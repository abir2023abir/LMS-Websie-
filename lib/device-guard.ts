import { randomBytes } from 'node:crypto';
import type { NextResponse } from 'next/server';
import { kvGet, kvUpdate } from '@/lib/kv-store';
import { defineCollection } from '@/lib/records';

/**
 * Single-device rule for student accounts: the first device a student signs in on becomes
 * their authorized device; a sign-in from any other device is refused and shown to the admin
 * as a security alert. The admin can allow a new device for one student, or turn the rule off.
 * Staff accounts (instructor, admin) are never limited.
 */
const KEY = 'device-guard'; // before devices had their own rows: { enabled, devices, alerts } in one value
const SETTINGS_KEY = 'device-guard-settings';
const ALERTS_KEY = 'device-guard-alerts';
const COOKIE = 'cbs_device';
const MAX_ALERTS = 100;

type Bound = { deviceId: string; boundAt: string; agent: string };
export type DeviceAlert = { id: string; at: string; studentId: string; name: string; email: string; agent: string; ip: string };
type LegacyStore = { enabled?: boolean; devices?: Record<string, Bound>; alerts?: DeviceAlert[] };

const legacy = () => kvGet<LegacyStore | null>(KEY, null).catch(() => null);

/** Each student's authorized device is its own row (id = student id), so sign-ins never save over each other. */
const devices = defineCollection<Bound & { id: string }>({
  name: 'devices', blobKey: 'device-records', order: 'oldest-first',
  studentId: (row) => row.id,
  legacy: async () => Object.entries((await legacy())?.devices || {}).map(([id, bound]) => ({ ...bound, id })),
});

async function ruleEnabled() {
  const saved = await kvGet<{ enabled?: boolean } | null>(SETTINGS_KEY, null).catch(() => null);
  return (saved ?? (await legacy()))?.enabled !== false;
}

async function readAlerts(): Promise<DeviceAlert[]> {
  const saved = await kvGet<DeviceAlert[] | null>(ALERTS_KEY, null).catch(() => null);
  if (Array.isArray(saved)) return saved;
  const old = (await legacy())?.alerts;
  return Array.isArray(old) ? old : [];
}

function cookieDevice(request: Request) {
  const raw = request.headers.get('cookie') || '';
  const part = raw.split(';').map((item) => item.trim()).find((item) => item.startsWith(`${COOKIE}=`));
  const value = part ? part.slice(COOKIE.length + 1) : '';
  return /^[a-f0-9]{32}$/.test(value) ? value : '';
}

/** A short, readable name for the browser, e.g. "Chrome on Windows". */
function describeAgent(agent: string) {
  const browser = /Edg\//.test(agent) ? 'Edge' : /OPR\//.test(agent) ? 'Opera' : /Chrome\//.test(agent) ? 'Chrome' : /Firefox\//.test(agent) ? 'Firefox' : /Safari\//.test(agent) ? 'Safari' : 'Browser';
  const system = /Android/.test(agent) ? 'Android' : /iPhone|iPad/.test(agent) ? 'iOS' : /Windows/.test(agent) ? 'Windows' : /Mac OS X/.test(agent) ? 'macOS' : /Linux/.test(agent) ? 'Linux' : 'unknown device';
  return `${browser} on ${system}`;
}

type Person = { id: string; name: string; email: string; roles: string[] };

/**
 * Call after the password (or Google sign-in) is accepted and before the session is set.
 * `ok: false` means this device is not the student's authorized one.
 */
export async function checkDevice(request: Request, person: Person, ip: string): Promise<{ ok: true; deviceId: string } | { ok: false; message: string }> {
  const deviceId = cookieDevice(request) || randomBytes(16).toString('hex');
  const limited = person.roles.includes('Student') && !person.roles.includes('Instructor') && !person.roles.includes('Admin');
  if (!limited) return { ok: true, deviceId };

  if (!(await ruleEnabled())) return { ok: true, deviceId };
  const agent = describeAgent(request.headers.get('user-agent') || '');
  // The first device saved wins, even when two devices sign in at the same moment.
  const bound = await devices.update(person.id, (current) => current || { id: person.id, deviceId, boundAt: new Date().toISOString(), agent });
  if (bound?.deviceId === deviceId) return { ok: true, deviceId };

  const alert: DeviceAlert = { id: randomBytes(6).toString('hex'), at: new Date().toISOString(), studentId: person.id, name: person.name, email: person.email, agent, ip };
  const start = await readAlerts();
  await kvUpdate<DeviceAlert[]>(ALERTS_KEY, start, (alerts) => [alert, ...(Array.isArray(alerts) ? alerts : [])].slice(0, MAX_ALERTS));
  return { ok: false, message: 'This account is already in use on another device. Ask the admin to allow this device.' };
}

/** Remembers the device in the browser for a year, so the same browser is recognised next time. */
export function attachDeviceCookie(response: NextResponse, deviceId: string) {
  response.cookies.set(COOKIE, deviceId, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 365 });
}

export async function deviceOverview() {
  const [enabled, alerts, protectedCount] = await Promise.all([ruleEnabled(), readAlerts(), devices.count()]);
  const shown = alerts.slice(0, 10);
  // Only the students in the alerts shown, to tell whether each is still blocked.
  const found = await Promise.all([...new Set(shown.map((alert) => alert.studentId))].map(async (id) => [id, await devices.get(id)] as const));
  return {
    enabled,
    protectedCount,
    devices: Object.fromEntries(found.filter(([, bound]) => bound)) as Record<string, Bound>,
    alerts: shown,
  };
}

export async function setDeviceRule(enabled: boolean) {
  await kvUpdate<{ enabled: boolean }>(SETTINGS_KEY, { enabled: true }, () => ({ enabled }));
}

/** Forgets the student's authorized device: the next device they sign in on becomes the new one. */
export async function resetDevice(studentId: string) {
  await devices.remove(studentId);
}
