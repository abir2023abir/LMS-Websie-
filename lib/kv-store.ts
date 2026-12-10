import fs from 'fs';
import path from 'path';
import { dataPath } from '@/lib/data-dir';

// Small persistent key → JSON store. Uses the Supabase `app_kv` table when the
// service role key is configured (required on Vercel, where local files are
// wiped between cold starts) and a local JSON file otherwise.
//
// kvSet overwrites a key. Code that reads a value, changes it and writes it back
// must use kvUpdate instead: two people saving at the same moment would otherwise
// overwrite each other and one of the saves would be lost.
const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, '');
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const useSupabase = Boolean(supabaseUrl && supabaseKey);

export function supabaseHeaders(extra: Record<string, string> = {}): Record<string, string> {
  // New sb_secret_ keys are not JWTs and must only go in the apikey header.
  const legacyJwt = supabaseKey!.startsWith('eyJ');
  return {
    apikey: supabaseKey!,
    ...(legacyJwt ? { Authorization: `Bearer ${supabaseKey}` } : {}),
    'Content-Type': 'application/json',
    ...extra,
  };
}

export const restUrl = (pathAndQuery: string) => `${supabaseUrl}/rest/v1/${pathAndQuery}`;

const fileFor = (key: string) => dataPath(`kv-${key.replace(/[^a-z0-9_-]/gi, '_')}.json`);

function readFile<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(fileFor(key), 'utf8')) as T;
  } catch {
    return fallback;
  }
}

function writeFile(key: string, value: unknown) {
  const file = fileFor(key);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // Write to a temporary file and rename it, so a crash mid-write never leaves half a file.
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(value, null, 2));
  fs.renameSync(temp, file);
}

// Short in-memory cache so one page load (or a ranking of many students) reads each
// key once instead of dozens of times. Writes update the cache immediately.
const CACHE_MS = 5000;
const cache = new Map<string, { at: number; value: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

async function readRemote<T>(key: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(restUrl(`app_kv?key=eq.${encodeURIComponent(key)}&select=data`), { headers: supabaseHeaders(), cache: 'no-store' });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const rows = (await res.json()) as { data: T }[];
    return rows[0]?.data ?? fallback;
  } catch (error) {
    console.error(`[kv-store] Supabase read of "${key}" failed, using local file:`, error);
    return readFile(key, fallback);
  }
}

// Callers often change what they read; hand each one its own copy.
const copy = <T>(value: T): T => (value === null || typeof value !== 'object' ? value : structuredClone(value));

export async function kvGet<T>(key: string, fallback: T): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return copy((hit.value ?? fallback) as T);
  let pending = inflight.get(key) as Promise<T | null> | undefined;
  if (!pending) {
    pending = (useSupabase ? readRemote<T | null>(key, null) : Promise.resolve(readFile<T | null>(key, null)))
      .then((value) => { cache.set(key, { at: Date.now(), value }); return value; })
      .finally(() => inflight.delete(key));
    inflight.set(key, pending);
  }
  const value = await pending;
  return copy((value ?? fallback) as T);
}

export async function kvSet<T>(key: string, value: T): Promise<void> {
  if (!useSupabase) {
    writeFile(key, value);
  } else {
    const res = await fetch(restUrl('app_kv?on_conflict=key'), {
      method: 'POST',
      headers: supabaseHeaders({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify({ key, data: value, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(`Could not save "${key}" (status ${res.status}). Run supabase/app_kv.sql first.`);
  }
  cache.set(key, { at: Date.now(), value: copy(value) });
}

/**
 * Every key that starts with `prefix` and its value, read in pages of 1000. Only with Supabase:
 * resolves to null for local files, where callers read the keys they need one by one.
 */
export async function kvGetPrefix<T>(prefix: string): Promise<Map<string, T> | null> {
  if (!useSupabase) return null;
  const found = new Map<string, T>();
  if (/[%_*\\]/.test(prefix)) throw new Error('A key prefix cannot contain %, _, * or \\.');
  const pattern = encodeURIComponent(`${prefix}*`);
  for (let after = ''; ;) {
    const res = await fetch(restUrl(`app_kv?key=like.${pattern}${after ? `&key=gt.${encodeURIComponent(after)}` : ''}&select=key,data&order=key.asc&limit=1000`), { headers: supabaseHeaders(), cache: 'no-store' });
    if (!res.ok) throw new Error(`Could not read "${prefix}*" (status ${res.status}).`);
    const rows = (await res.json()) as { key: string; data: T }[];
    for (const row of rows) found.set(row.key, row.data);
    if (rows.length < 1000) return found;
    after = rows[rows.length - 1].key;
  }
}

/* ─────────────────────────────────────────────
   Safe read-change-write
───────────────────────────────────────────── */

/** Saves made in this server instance wait for each other, key by key. */
const locks = new Map<string, Promise<unknown>>();

export async function withLock<T>(name: string, task: () => Promise<T>): Promise<T> {
  const before = locks.get(name) || Promise.resolve();
  const run = before.catch(() => undefined).then(task);
  const tail = run.catch(() => undefined);
  locks.set(name, tail);
  try {
    return await run;
  } finally {
    if (locks.get(name) === tail) locks.delete(name);
  }
}

const MAX_TRIES = 12;
export const pause = (tries: number) => new Promise((resolve) => setTimeout(resolve, Math.min(400, 15 * 2 ** tries) * (0.5 + Math.random())));

/** Whether app_kv has the version column (added by supabase/app_kv.sql). Checked once per instance. */
let versioned: boolean | null = null;
let warnedUnversioned = false;

/** True when Supabase reports a missing column or table, i.e. supabase/app_kv.sql has not been run. */
export async function isSchemaMissing(res: Response) {
  if (res.status === 404) return true;
  if (res.status !== 400) return false;
  const body = await res.clone().json().catch(() => null) as { code?: string } | null;
  return body?.code === '42703' || body?.code === 'PGRST204' || body?.code === '42P01' || body?.code === 'PGRST205';
}

type Change<T> = (current: T) => T | undefined | Promise<T | undefined>;

/**
 * Reads `key`, passes its value to `change` and saves what `change` returns, without
 * losing a save made by someone else at the same moment: if the value changed in
 * between, `change` runs again on the newer value. Return `undefined` from `change`
 * to save nothing. `change` may run more than once, so it must not have side effects.
 * Resolves to the value that is stored afterwards.
 */
export async function kvUpdate<T>(key: string, fallback: T, change: Change<T>): Promise<T> {
  return withLock(`kv:${key}`, async () => {
    if (!useSupabase) {
      const current = readFile<T | null>(key, null) ?? copy(fallback);
      const next = await change(copy(current));
      if (next === undefined) return current;
      writeFile(key, next);
      cache.set(key, { at: Date.now(), value: copy(next) });
      return next;
    }

    for (let tries = 0; tries < MAX_TRIES; tries += 1) {
      if (versioned === false) {
        // The table is still the old shape: save the old way and say so in the logs.
        if (!warnedUnversioned) {
          warnedUnversioned = true;
          console.error('[kv-store] app_kv has no version column; saves can overwrite each other. Run supabase/app_kv.sql again.');
        }
        const current = (await readRemote<T | null>(key, null)) ?? copy(fallback);
        const next = await change(copy(current));
        if (next === undefined) return current;
        await kvSet(key, next);
        return next;
      }

      const res = await fetch(restUrl(`app_kv?key=eq.${encodeURIComponent(key)}&select=data,version`), { headers: supabaseHeaders(), cache: 'no-store' });
      if (!res.ok) {
        if (await isSchemaMissing(res)) { versioned = false; continue; }
        throw new Error(`Could not read "${key}" (status ${res.status}).`);
      }
      versioned = true;
      const rows = (await res.json()) as { data: T | null; version: number }[];
      const row = rows[0];
      const current = row ? (row.data ?? copy(fallback)) : copy(fallback);
      const next = await change(copy(current));
      if (next === undefined) return current;

      // Save only if nobody saved since we read; otherwise read again and redo the change.
      const write = row
        ? await fetch(restUrl(`app_kv?key=eq.${encodeURIComponent(key)}&version=eq.${row.version}&select=version`), {
            method: 'PATCH',
            headers: supabaseHeaders({ Prefer: 'return=representation' }),
            body: JSON.stringify({ data: next }),
          })
        : await fetch(restUrl('app_kv?on_conflict=key&select=version'), {
            method: 'POST',
            headers: supabaseHeaders({ Prefer: 'resolution=ignore-duplicates,return=representation' }),
            body: JSON.stringify({ key, data: next }),
          });
      if (!write.ok) throw new Error(`Could not save "${key}" (status ${write.status}). Run supabase/app_kv.sql first.`);
      const saved = (await write.json()) as unknown[];
      if (saved.length === 1) {
        cache.set(key, { at: Date.now(), value: copy(next) });
        return next;
      }
      await pause(tries);
    }
    throw new Error(`"${key}" is busy right now. Please try again.`);
  });
}

/**
 * Saves one item of a list stored under `key`: replaces the item whose id is `id`, or adds the
 * item `build` returns (at the start or the end) when there is none. `build` gets the saved item
 * with that id, if any, and the whole list, and may run more than once. Resolves to the saved item.
 */
export async function kvListPut<T extends { id: string }>(
  key: string,
  id: string | undefined,
  build: (existing: T | undefined, list: T[]) => T,
  position: 'start' | 'end' = 'start',
): Promise<T> {
  let saved!: T;
  await kvUpdate<T[]>(key, [], (current) => {
    const list = Array.isArray(current) ? current : [];
    const existing = id ? list.find((item) => item.id === id) : undefined;
    saved = build(existing, list);
    if (existing) return list.map((item) => (item.id === existing.id ? saved : item));
    return position === 'start' ? [saved, ...list] : [...list, saved];
  });
  return saved;
}

/** Sets one entry of a map stored under `key` (null or undefined removes it), keeping every other entry. */
export async function kvMapSet<V>(key: string, entry: string, value: V | null | undefined): Promise<void> {
  await kvUpdate<Record<string, V>>(key, {}, (current) => {
    const map = current && typeof current === 'object' && !Array.isArray(current) ? current : {};
    if (value === null || value === undefined) {
      if (!(entry in map)) return undefined;
      delete map[entry];
    } else {
      map[entry] = value;
    }
    return map;
  });
}

/** Removes the items `remove` picks from the list stored under `key`. */
export async function kvListRemove<T>(key: string, remove: (item: T) => boolean): Promise<void> {
  await kvUpdate<T[]>(key, [], (current) => {
    const list = Array.isArray(current) ? current : [];
    return list.some(remove) ? list.filter((item) => !remove(item)) : undefined;
  });
}

/** Whether the store can be used, and whether the database still needs supabase/app_kv.sql run (again). */
export async function kvHealth(): Promise<{ ok: boolean; mode: 'supabase' | 'file'; upgrade?: boolean; message?: string }> {
  if (!useSupabase) return { ok: true, mode: 'file' };
  try {
    const res = await fetch(restUrl('app_kv?select=key&limit=1'), { headers: supabaseHeaders(), cache: 'no-store' });
    if (!res.ok) {
      return {
        ok: false,
        mode: 'supabase',
        message: res.status === 404 ? 'The app_kv table does not exist yet.' : `Supabase answered with status ${res.status}.`,
      };
    }
    const [kv, records] = await Promise.all([
      fetch(restUrl('app_kv?select=version&limit=1'), { headers: supabaseHeaders(), cache: 'no-store' }),
      fetch(restUrl('app_records?select=version&limit=1'), { headers: supabaseHeaders(), cache: 'no-store' }),
    ]);
    if (!kv.ok || !records.ok) {
      return {
        ok: false,
        mode: 'supabase',
        upgrade: true,
        message: 'The database needs the update that stops two saves at the same moment from overwriting each other.',
      };
    }
    return { ok: true, mode: 'supabase' };
  } catch {
    return { ok: false, mode: 'supabase', message: 'Supabase could not be reached.' };
  }
}
