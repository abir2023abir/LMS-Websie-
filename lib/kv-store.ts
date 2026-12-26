import fs from 'fs';
import path from 'path';
import { dataPath } from '@/lib/data-dir';

// Small persistent key → JSON store. Uses the Supabase `app_kv` table when the
// service role key is configured (required on Vercel, where local files are
// wiped between cold starts) and a local JSON file otherwise.
const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, '');
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const useSupabase = Boolean(supabaseUrl && supabaseKey);

function headers(): Record<string, string> {
  // New sb_secret_ keys are not JWTs and must only go in the apikey header.
  const legacyJwt = supabaseKey!.startsWith('eyJ');
  return {
    apikey: supabaseKey!,
    ...(legacyJwt ? { Authorization: `Bearer ${supabaseKey}` } : {}),
    'Content-Type': 'application/json',
  };
}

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
  fs.writeFileSync(file, JSON.stringify(value, null, 2));
}

// Short in-memory cache so one page load (or a ranking of many students) reads each
// key once instead of dozens of times. Writes update the cache immediately.
const CACHE_MS = 5000;
const cache = new Map<string, { at: number; value: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

async function readRemote<T>(key: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/app_kv?key=eq.${encodeURIComponent(key)}&select=data`, { headers: headers(), cache: 'no-store' });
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

/** One read straight from the store, leaving nothing in memory. For large records such as pictures. */
export async function kvReadOnce<T>(key: string): Promise<T | null> {
  return useSupabase ? readRemote<T | null>(key, null) : readFile<T | null>(key, null);
}

export async function kvSet<T>(key: string, value: T): Promise<void> {
  if (!useSupabase) {
    writeFile(key, value);
  } else {
    const res = await fetch(`${supabaseUrl}/rest/v1/app_kv?on_conflict=key`, {
      method: 'POST',
      headers: { ...headers(), Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ key, data: value, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(`Could not save "${key}" (status ${res.status}). Run supabase/app_kv.sql first.`);
  }
  if (!key.startsWith('media-')) cache.set(key, { at: Date.now(), value: copy(value) });
}

/**
 * Everything saved under keys that start with `prefix`, newest first (at most `limit`).
 * Lets each student keep their own small record instead of one giant shared list.
 * Keep `_` and `%` out of prefixes: the database reads them as wildcards.
 */
export async function kvList<T>(prefix: string, limit = 5000): Promise<T[]> {
  if (!useSupabase) {
    try {
      const wanted = path.basename(fileFor(prefix)).replace(/\.json$/, '');
      const dir = path.dirname(fileFor(prefix));
      const files = fs.readdirSync(dir).filter((name) => name.startsWith(wanted) && name.endsWith('.json'));
      return files
        .map((name) => ({ name, at: fs.statSync(path.join(dir, name)).mtimeMs }))
        .sort((a, b) => b.at - a.at)
        .slice(0, limit)
        .map((file) => JSON.parse(fs.readFileSync(path.join(dir, file.name), 'utf8')) as T);
    } catch {
      return [];
    }
  }
  try {
    const url = `${supabaseUrl}/rest/v1/app_kv?key=like.${encodeURIComponent(prefix)}*&select=data&order=updated_at.desc&limit=${Math.max(1, Math.min(limit, 10000))}`;
    const res = await fetch(url, { headers: headers(), cache: 'no-store' });
    if (!res.ok) throw new Error(`status ${res.status}`);
    return ((await res.json()) as { data: T }[]).map((row) => row.data).filter((value) => value !== null && value !== undefined);
  } catch (error) {
    console.error(`[kv-store] Supabase listing of "${prefix}*" failed:`, error);
    return [];
  }
}

// One change at a time per key inside this server, so two requests that arrive together
// (for example the buyer's return page and the payment gateway's notice) cannot both
// read the same old value and overwrite each other.
const locks = new Map<string, Promise<unknown>>();
export async function withLock<T>(name: string, work: () => Promise<T>): Promise<T> {
  const previous = locks.get(name) || Promise.resolve();
  const run = previous.catch(() => undefined).then(work);
  const tail = run.catch(() => undefined);
  locks.set(name, tail);
  try {
    return await run;
  } finally {
    if (locks.get(name) === tail) locks.delete(name);
  }
}

/** Whether the store can be used: false on Vercel until supabase/app_kv.sql has been run. */
export async function kvHealth(): Promise<{ ok: boolean; mode: 'supabase' | 'file'; message?: string }> {
  if (!useSupabase) return { ok: true, mode: 'file' };
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/app_kv?select=key&limit=1`, { headers: headers(), cache: 'no-store' });
    if (res.ok) return { ok: true, mode: 'supabase' };
    return {
      ok: false,
      mode: 'supabase',
      message: res.status === 404 ? 'The app_kv table does not exist yet.' : `Supabase answered with status ${res.status}.`,
    };
  } catch {
    return { ok: false, mode: 'supabase', message: 'Supabase could not be reached.' };
  }
}
