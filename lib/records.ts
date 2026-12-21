import { isSchemaMissing, kvGet, kvSet, kvUpdate, pause, restUrl, supabaseHeaders, useSupabase, withLock } from '@/lib/kv-store';

// Lists that grow with every student (quiz attempts, payments, enrollments, …) are kept
// one item per row in the Supabase `app_records` table. Saving one item never rewrites
// the others, so many students can save at the same moment without overwriting each
// other, and nothing has to be cut off to keep a list small.
//
// Without Supabase (local development), or until supabase/app_kv.sql has created the
// table, a collection is stored as one list under `blobKey` and changed with kvUpdate,
// which is still safe, only slower for very large lists.

type Item = { id: string };
type Filter = { studentId?: string; courseId?: string };

export type CollectionDef<T extends Item> = {
  /** Row label in app_records. */
  name: string;
  /** The app_kv key that held the whole list before (and still does without the table). */
  blobKey: string;
  /** Order the list functions return. 'newest-first' lists put new items at the front. */
  order: 'newest-first' | 'oldest-first';
  studentId?: (item: T) => string | undefined;
  courseId?: (item: T) => string | undefined;
  /** A value to look items up by, such as a payment's transaction id. */
  ref?: (item: T) => string | undefined;
  /** Builds the starting list when `blobKey` holds nothing (data kept in an older shape). */
  legacy?: () => Promise<T[]>;
};

export type Collection<T extends Item> = {
  list(filter?: Filter): Promise<T[]>;
  get(id: string): Promise<T | null>;
  /** Saves the item, replacing any saved item with the same id. */
  put(item: T): Promise<T>;
  /**
   * Reads the item (null when there is none), passes it to `change` and saves the result,
   * redoing the change if someone else saved the same item in between. Return undefined to
   * save nothing. Resolves to the stored item afterwards.
   */
  update(id: string, change: (current: T | null) => T | undefined | Promise<T | undefined>): Promise<T | null>;
  remove(id: string): Promise<void>;
  /** Items whose `ref` value equals `ref`. */
  findByRef(ref: string): Promise<T[]>;
  count(filter?: Filter): Promise<number>;
};

const PAGE = 1000; // Supabase returns at most 1000 rows per request by default.
const CACHE_MS = 2000;
const MISSING_RECHECK_MS = 30000;
const MAX_TRIES = 12;

/** When this instance last found app_records missing (0 = present or unknown). */
let missingSince = 0;

function tableReady() {
  return useSupabase && (!missingSince || Date.now() - missingSince > MISSING_RECHECK_MS);
}

const copy = <T>(value: T): T => structuredClone(value);

export function defineCollection<T extends Item>(def: CollectionDef<T>): Collection<T> {
  const cache = new Map<string, { at: number; value: T[] }>();
  const inflight = new Map<string, Promise<T[]>>();
  const forget = () => cache.clear();
  /** Set when this instance saved into the blob, so the copy into the table must run again. */
  let wroteBlob = false;
  let migrating: Promise<void> | null = null;
  const markerKey = `records-migrated:${def.name}`;

  const columns = (item: T) => ({
    collection: def.name,
    id: item.id,
    student_id: def.studentId?.(item) || null,
    course_id: def.courseId?.(item) || null,
    ref: def.ref?.(item) || null,
    data: item,
  });

  const matches = (item: T, filter: Filter = {}) =>
    (!filter.studentId || def.studentId?.(item) === filter.studentId)
    && (!filter.courseId || def.courseId?.(item) === filter.courseId);

  /* ── blob storage (local files, or before the table exists) ── */
  async function blobList(): Promise<T[]> {
    const saved = await kvGet<T[] | null>(def.blobKey, null);
    if (Array.isArray(saved)) return saved;
    return def.legacy ? def.legacy() : [];
  }

  async function blobChange(change: (list: T[]) => T[] | undefined | Promise<T[] | undefined>) {
    wroteBlob = true;
    const start = def.legacy && !Array.isArray(await kvGet<T[] | null>(def.blobKey, null)) ? await def.legacy() : [];
    return kvUpdate<T[]>(def.blobKey, start, (current) => change(Array.isArray(current) ? current : start));
  }

  const blobInsert = (list: T[], item: T) => {
    const index = list.findIndex((row) => row.id === item.id);
    if (index >= 0) return list.map((row, at) => (at === index ? item : row));
    return def.order === 'newest-first' ? [item, ...list] : [...list, item];
  };

  /* ── table storage ── */
  async function request(pathAndQuery: string, init: RequestInit = {}, extraHeaders: Record<string, string> = {}) {
    const res = await fetch(restUrl(pathAndQuery), { ...init, headers: supabaseHeaders(extraHeaders), cache: 'no-store' });
    if (!res.ok && await isSchemaMissing(res)) {
      missingSince = Date.now();
      return null;
    }
    if (!res.ok) throw new Error(`Could not reach the ${def.name} list (status ${res.status}).`);
    missingSince = 0;
    return res;
  }

  /** Copies the old list into the table once. Safe to run twice: rows that already exist are kept. */
  async function migrate() {
    if (migrating) return migrating;
    migrating = (async () => {
      if (!wroteBlob && (await kvGet<boolean>(markerKey, false))) return;
      // Never mark the copy done unless the table is really there (an empty list copies nothing).
      if (!(await request('app_records?select=id&limit=1'))) throw new Error('app_records table missing');
      const old = await blobList();
      // Insert oldest first so the row order matches the old list order.
      const ordered = def.order === 'newest-first' ? [...old].reverse() : old;
      const unique = [...new Map(ordered.filter((item) => item && item.id).map((item) => [item.id, item])).values()];
      for (let start = 0; start < unique.length; start += 500) {
        const res = await request('app_records?on_conflict=collection,id', {
          method: 'POST',
          body: JSON.stringify(unique.slice(start, start + 500).map(columns)),
        }, { Prefer: 'resolution=ignore-duplicates,return=minimal' });
        if (!res) throw new Error('app_records table missing');
      }
      await kvSet(markerKey, true);
      wroteBlob = false;
    })();
    try {
      await migrating;
    } catch (error) {
      migrating = null;
      throw error;
    }
  }

  /** True when the table can be used for this collection (and holds the old items). */
  async function tableInUse() {
    if (!tableReady()) return false;
    if (wroteBlob) migrating = null; // items were saved into the blob meanwhile: copy them too
    try {
      await migrate();
      return !missingSince || Date.now() - missingSince > MISSING_RECHECK_MS;
    } catch (error) {
      if (missingSince && Date.now() - missingSince < MISSING_RECHECK_MS) return false;
      throw error;
    }
  }

  const filterQuery = (filter: Filter = {}) =>
    `collection=eq.${encodeURIComponent(def.name)}`
    + (filter.studentId ? `&student_id=eq.${encodeURIComponent(filter.studentId)}` : '')
    + (filter.courseId ? `&course_id=eq.${encodeURIComponent(filter.courseId)}` : '');

  async function tableList(filter?: Filter): Promise<T[] | null> {
    const rows: T[] = [];
    let after = 0;
    for (;;) {
      const res = await request(`app_records?${filterQuery(filter)}&seq=gt.${after}&select=data,seq&order=seq.asc&limit=${PAGE}`);
      if (!res) return null;
      const page = (await res.json()) as { data: T; seq: number }[];
      for (const row of page) rows.push(row.data);
      if (page.length < PAGE) break;
      after = page[page.length - 1].seq;
    }
    return def.order === 'newest-first' ? rows.reverse() : rows;
  }

  async function tableRow(id: string) {
    const res = await request(`app_records?collection=eq.${encodeURIComponent(def.name)}&id=eq.${encodeURIComponent(id)}&select=data,version`);
    if (!res) return undefined;
    const rows = (await res.json()) as { data: T; version: number }[];
    return rows[0] ?? null;
  }

  return {
    async list(filter) {
      const cacheKey = JSON.stringify(filter || {});
      const fresh = (key: string) => {
        const hit = cache.get(key);
        return hit && Date.now() - hit.at < CACHE_MS ? hit.value : null;
      };
      // A page that just read the whole list (a course ranking, say) answers per-student reads from it.
      const cached = fresh(cacheKey) ?? fresh('{}')?.filter((item) => matches(item, filter));
      if (cached) return copy(cached);
      let pending = inflight.get(cacheKey);
      if (!pending) {
        pending = (async () => {
          let value: T[] | null = null;
          if (await tableInUse()) value = await tableList(filter);
          if (value === null) value = (await blobList()).filter((item) => matches(item, filter));
          cache.set(cacheKey, { at: Date.now(), value });
          return value;
        })().finally(() => inflight.delete(cacheKey));
        inflight.set(cacheKey, pending);
      }
      return copy(await pending);
    },

    async get(id) {
      if (await tableInUse()) {
        const row = await tableRow(id);
        if (row !== undefined) return row ? row.data : null;
      }
      return (await blobList()).find((item) => item.id === id) || null;
    },

    async put(item) {
      forget();
      if (await tableInUse()) {
        const res = await request('app_records?on_conflict=collection,id', {
          method: 'POST',
          body: JSON.stringify(columns(item)),
        }, { Prefer: 'resolution=merge-duplicates,return=minimal' });
        if (res) return item;
      }
      await blobChange((list) => blobInsert(list, item));
      return item;
    },

    async update(id, change) {
      forget();
      return withLock(`rec:${def.name}:${id}`, async () => {
        if (await tableInUse()) {
          for (let tries = 0; tries < MAX_TRIES; tries += 1) {
            const row = await tableRow(id);
            if (row === undefined) break; // table vanished: use the blob below
            const next = await change(row ? copy(row.data) : null);
            if (next === undefined) return row ? row.data : null;
            if (next.id !== id) throw new Error('An update cannot change the id.');
            const res = row
              ? await request(`app_records?collection=eq.${encodeURIComponent(def.name)}&id=eq.${encodeURIComponent(id)}&version=eq.${row.version}&select=id`, {
                  method: 'PATCH',
                  body: JSON.stringify({ data: next, student_id: def.studentId?.(next) || null, course_id: def.courseId?.(next) || null, ref: def.ref?.(next) || null }),
                }, { Prefer: 'return=representation' })
              : await request('app_records?on_conflict=collection,id&select=id', {
                  method: 'POST',
                  body: JSON.stringify(columns(next)),
                }, { Prefer: 'resolution=ignore-duplicates,return=representation' });
            if (!res) break;
            if (((await res.json()) as unknown[]).length === 1) {
              forget();
              return next;
            }
            await pause(tries);
          }
          if (!missingSince) throw new Error(`This ${def.name} item is busy right now. Please try again.`);
        }
        let result: T | null = null;
        await blobChange(async (list) => {
          const current = list.find((item) => item.id === id) || null;
          const next = await change(current ? copy(current) : null);
          result = next === undefined ? current : next;
          if (next === undefined) return undefined;
          return blobInsert(list, next);
        });
        forget();
        return result;
      });
    },

    async remove(id) {
      forget();
      if (await tableInUse()) {
        const res = await request(`app_records?collection=eq.${encodeURIComponent(def.name)}&id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }, { Prefer: 'return=minimal' });
        if (res) return;
      }
      await blobChange((list) => (list.some((item) => item.id === id) ? list.filter((item) => item.id !== id) : undefined));
    },

    async findByRef(ref) {
      if (!ref) return [];
      if (await tableInUse()) {
        const res = await request(`app_records?collection=eq.${encodeURIComponent(def.name)}&ref=eq.${encodeURIComponent(ref)}&select=data&order=seq.asc`);
        if (res) return ((await res.json()) as { data: T }[]).map((row) => row.data);
      }
      return (await blobList()).filter((item) => def.ref?.(item) === ref);
    },

    async count(filter) {
      if (await tableInUse()) {
        const res = await request(`app_records?${filterQuery(filter)}&select=id&limit=1`, {}, { Prefer: 'count=exact' });
        if (res) {
          const total = Number(res.headers.get('content-range')?.split('/')[1]);
          if (Number.isFinite(total)) return total;
        }
      }
      return (await blobList()).filter((item) => matches(item, filter)).length;
    },
  };
}
