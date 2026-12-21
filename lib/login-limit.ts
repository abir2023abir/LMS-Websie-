import { kvGet, kvUpdate } from '@/lib/kv-store';

// After 5 wrong tries from one address, that sign-in is locked for 15 minutes.
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
type Entry = { fails: number; first: number };

// Each address (or account) has its own saved count, so sign-ins happening together never
// save over each other's counts. Counts are also kept in memory: if saving fails (e.g.
// app_kv not set up yet) the in-memory count still applies and sign-in keeps working.
const memory = new Map<string, Entry>();
const entryKey = (key: string, subject: string) => `${key}:${subject.toLowerCase()}`;

export function clientIp(request: Request) {
  // Vercel sets these itself, so a visitor cannot choose them. A visitor can add to the front of
  // x-forwarded-for, so when only that header exists the last hop (added by the proxy) is used.
  const trusted = request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-real-ip');
  if (trusted) return trusted.split(',')[0].trim();
  const hops = (request.headers.get('x-forwarded-for') || '').split(',').map((hop) => hop.trim()).filter(Boolean);
  return hops[hops.length - 1] || 'unknown';
}

const live = (entry: Entry | null | undefined) => (entry && Date.now() - entry.first < WINDOW_MS ? entry : null);

async function liveEntry(key: string, subject: string): Promise<Entry | null> {
  const name = entryKey(key, subject);
  let stored: Entry | null = null;
  try {
    stored = await kvGet<Entry | null>(name, null);
  } catch {
    // fall back to memory only
  }
  const remembered = memory.get(name);
  return live(remembered && (!stored || remembered.fails > stored.fails) ? remembered : stored);
}

async function change(key: string, subject: string, next: (entry: Entry | null) => Entry | null): Promise<Entry | null> {
  const name = entryKey(key, subject);
  try {
    const saved = await kvUpdate<Entry | null>(name, null, (entry) => next(live(entry)));
    if (saved) memory.set(name, saved); else memory.delete(name);
    return saved;
  } catch (error) {
    console.error(`[login-limit] could not save "${key}", keeping count in memory:`, error);
    const saved = next(live(memory.get(name)));
    if (saved) memory.set(name, saved); else memory.delete(name);
    return saved;
  }
}

function minutesLeft(first: number) {
  const minutes = Math.ceil((first + WINDOW_MS - Date.now()) / 60000);
  return `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`;
}

/** Returns a message when this address is locked out, or null when it may try. */
export async function loginLocked(key: string, ip: string): Promise<string | null> {
  const entry = await liveEntry(key, ip);
  return entry && entry.fails >= MAX_FAILS ? minutesLeft(entry.first) : null;
}

/** Records a wrong try; returns how many tries are left (0 means now locked). */
export async function loginFailed(key: string, ip: string): Promise<number> {
  const entry = await change(key, ip, (current) => ({ fails: (current?.fails || 0) + 1, first: current?.first || Date.now() }));
  return Math.max(0, MAX_FAILS - (entry?.fails || 0));
}

/** Clears the count after a successful sign-in. */
export async function loginSucceeded(key: string, ip: string) {
  if (!(await liveEntry(key, ip))) return;
  await change(key, ip, () => null);
}

export function attemptsLeftMessage(left: number, base: string) {
  return left > 0 ? `${base} ${left} attempt${left === 1 ? '' : 's'} left.` : 'Too many attempts. Try again in 15 minutes.';
}
