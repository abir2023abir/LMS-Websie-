import { kvGet, kvGetPrefix, kvSet } from '@/lib/kv-store';
import { defineCollection } from '@/lib/records';

/* ─────────────────────────────────────────────
   Payment settings (admin → Payments)
───────────────────────────────────────────── */
export type ManualMethodId = 'bkash' | 'nagad' | 'rocket';

export type ManualMethod = {
  enabled: boolean;
  number: string;
  accountType: 'Personal' | 'Agent' | 'Merchant';
};

export type PaymentSettings = {
  ssl: { enabled: boolean; storeId: string; storePassword: string; live: boolean };
  manual: Record<ManualMethodId, ManualMethod>;
  manualInstructions: string;
};

export const manualMethodLabels: Record<ManualMethodId, string> = { bkash: 'bKash', nagad: 'Nagad', rocket: 'Rocket' };

const emptyManual = (): ManualMethod => ({ enabled: false, number: '', accountType: 'Personal' });

// .env values seed the form; placeholders like "your_store_id" are ignored. SSLCommerz stays
// off until the admin switches it on in Payments.
const envValue = (value?: string) => (value && !/^your[_-]/i.test(value) ? value : '');

export const defaultPaymentSettings: PaymentSettings = {
  ssl: {
    enabled: false,
    storeId: envValue(process.env.SSLCOMMERZ_STORE_ID),
    storePassword: envValue(process.env.SSLCOMMERZ_STORE_PASSWORD),
    live: process.env.SSLCOMMERZ_IS_LIVE === 'true',
  },
  manual: { bkash: emptyManual(), nagad: emptyManual(), rocket: emptyManual() },
  manualInstructions: 'Use "Send Money" to the number below, then enter your sender number and Transaction ID. Your course opens as soon as we confirm the payment.',
};

export async function getPaymentSettings(): Promise<PaymentSettings> {
  const saved = await kvGet<Partial<PaymentSettings>>('payment-settings', {});
  return {
    ssl: { ...defaultPaymentSettings.ssl, ...saved.ssl },
    manual: {
      bkash: { ...emptyManual(), ...saved.manual?.bkash },
      nagad: { ...emptyManual(), ...saved.manual?.nagad },
      rocket: { ...emptyManual(), ...saved.manual?.rocket },
    },
    manualInstructions: saved.manualInstructions ?? defaultPaymentSettings.manualInstructions,
  };
}

export async function savePaymentSettings(next: PaymentSettings) {
  await kvSet('payment-settings', next);
}

/** What students may see: enabled methods and receiving numbers, never the SSLCommerz password. */
export async function publicPaymentMethods() {
  const settings = await getPaymentSettings();
  const ssl = settings.ssl.enabled && Boolean(settings.ssl.storeId && settings.ssl.storePassword);
  const manual = (Object.keys(settings.manual) as ManualMethodId[])
    .filter((id) => settings.manual[id].enabled && settings.manual[id].number.trim())
    .map((id) => ({ id, label: manualMethodLabels[id], number: settings.manual[id].number.trim(), accountType: settings.manual[id].accountType }));
  return { ssl, manual, manualInstructions: settings.manualInstructions };
}

/* ─────────────────────────────────────────────
   Payment records
───────────────────────────────────────────── */
export type PaymentStatus = 'pending' | 'approved' | 'rejected' | 'paid' | 'failed';

export type PaymentRecord = {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  transactionId: string;
  senderNumber: string;
  screenshot: string; // proof id, '' when none
  source: 'sslcommerz' | 'manual';
  createdAt: string;
  updatedAt: string;
};

const PAYMENTS_KEY = 'payments';
const payments = defineCollection<PaymentRecord>({
  name: 'payments', blobKey: PAYMENTS_KEY, order: 'newest-first',
  studentId: (payment) => payment.studentId, courseId: (payment) => payment.courseId,
  ref: (payment) => payment.transactionId,
});

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export async function listPayments(): Promise<PaymentRecord[]> {
  return payments.list();
}

export async function paymentsOf(studentId: string): Promise<PaymentRecord[]> {
  return payments.list({ studentId });
}

export async function getPayment(id: string) {
  return payments.get(id);
}

/** The payment with this transaction id (looked up by index, not by reading every payment). */
export async function findPaymentByTransaction(transactionId: string, source: PaymentRecord['source']) {
  return (await payments.findByRef(transactionId.trim())).find((payment) => payment.source === source) || null;
}

const grantsAccess = (status: PaymentStatus) => status === 'paid' || status === 'approved';

function buildPayment(input: Partial<PaymentRecord> & { studentName: string; courseTitle: string }, existing: PaymentRecord | null, id: string): PaymentRecord {
  const now = new Date().toISOString();
  const source = input.source || existing?.source || 'manual';
  const record: PaymentRecord = {
    id,
    studentId: input.studentId ?? existing?.studentId ?? '',
    studentName: input.studentName.trim(),
    studentEmail: (input.studentEmail ?? existing?.studentEmail ?? '').trim(),
    courseId: input.courseId ?? existing?.courseId ?? '',
    courseTitle: input.courseTitle.trim(),
    amount: Number(input.amount ?? existing?.amount) || 0,
    method: (input.method ?? existing?.method ?? '').trim() || (source === 'sslcommerz' ? 'SSLCommerz' : 'Personal bKash'),
    status: input.status || existing?.status || 'pending',
    transactionId: (input.transactionId ?? existing?.transactionId ?? '').trim(),
    senderNumber: (input.senderNumber ?? existing?.senderNumber ?? '').trim(),
    screenshot: input.screenshot ?? existing?.screenshot ?? '',
    source,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  if (!record.studentName || !record.courseTitle) throw new Error('Student and course are required.');
  return record;
}

export async function savePayment(input: Partial<PaymentRecord> & { studentName: string; courseTitle: string }): Promise<PaymentRecord> {
  const id = input.id || uid('pay');
  const record = (await payments.update(id, (existing) => buildPayment(input, existing, id)))!;
  if (grantsAccess(record.status) && record.studentId && record.courseId) await grantEnrollment(record.studentId, record.courseId);
  return record;
}

/**
 * Saves a new manual payment whose id comes from its Transaction ID, so the same Transaction ID
 * can be claimed only once even when two forms are sent at the same moment. Resolves to null
 * when the Transaction ID was already used.
 */
export async function createManualPayment(input: Partial<PaymentRecord> & { studentName: string; courseTitle: string; transactionId: string }) {
  const transactionId = input.transactionId.trim().toUpperCase();
  if (!/^[A-Z0-9]{6,20}$/.test(transactionId)) throw new Error('Enter the Transaction ID from your payment message.');
  if (await findPaymentByTransaction(transactionId, 'manual')) return null; // saved before ids came from Transaction IDs
  const id = `pay-manual-${transactionId}`;
  let created = false;
  const record = await payments.update(id, (existing) => {
    created = !existing;
    return existing ? undefined : buildPayment({ ...input, transactionId, source: 'manual' }, null, id);
  });
  return created ? record : null;
}

/**
 * Changes a saved payment from its current saved state, so two changes arriving together
 * (for example SSLCommerz's return page and its server notice) cannot undo each other.
 * Return undefined from `change` to leave the payment as it is.
 */
export async function updatePayment(id: string, change: (current: PaymentRecord) => Partial<PaymentRecord> | undefined) {
  const record = await payments.update(id, (current) => {
    if (!current) return undefined;
    const patch = change(current);
    return patch ? { ...current, ...patch, id: current.id, updatedAt: new Date().toISOString() } : undefined;
  });
  if (record && grantsAccess(record.status) && record.studentId && record.courseId) await grantEnrollment(record.studentId, record.courseId);
  return record;
}

export async function setPaymentStatus(id: string, status: PaymentStatus) {
  const record = await updatePayment(id, () => ({ status }));
  if (!record) throw new Error('Payment not found.');
  return record;
}

export async function deletePayment(id: string) {
  const payment = await payments.get(id);
  await payments.remove(id);
  if (payment?.screenshot) await kvSet(`payment-proof-${payment.screenshot}`, null);
}

/* Screenshots are kept as data URLs under their own key so the payment list stays small. */
const MAX_PROOF_BYTES = 3 * 1024 * 1024;
const PROOF_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

export async function saveProof(file: File): Promise<string> {
  if (!PROOF_TYPES.has(file.type)) throw new Error('Screenshot must be a PNG, JPG, WEBP or GIF image.');
  if (file.size > MAX_PROOF_BYTES) throw new Error('Screenshot must be 3 MB or smaller.');
  const id = uid('proof');
  const dataUrl = `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString('base64')}`;
  await kvSet(`payment-proof-${id}`, dataUrl);
  return id;
}

export async function readProof(id: string): Promise<{ type: string; bytes: Buffer } | null> {
  const dataUrl = await kvGet<string | null>(`payment-proof-${id.replace(/[^a-z0-9-]/gi, '')}`, null);
  const match = dataUrl?.match(/^data:([^;]+);base64,(.+)$/);
  return match ? { type: match[1], bytes: Buffer.from(match[2], 'base64') } : null;
}

/* ─────────────────────────────────────────────
   Enrollments: one row per student and course
───────────────────────────────────────────── */
export type EnrollmentRecord = { id: string; studentId: string; courseId: string; at: string };

/** One course can hold this many students. */
export const COURSE_ENROLLMENT_CAP = 100_000;
const ROSTER_BATCH = 1000;
const enrollmentId = (studentId: string, courseId: string) => `${studentId}:${courseId}`;

/**
 * Enrollments saved before they had their own rows: an `enrollments` map, per-course rosters
 * in batches of 1000 with a counter, and the enrollment time under its own key. Read once,
 * when the enrollments list is first used.
 */
async function legacyEnrollmentRecords(): Promise<EnrollmentRecord[]> {
  const pairs = new Map<string, EnrollmentRecord>();
  const add = (studentId: string, courseId: string) => {
    if (studentId && courseId) pairs.set(enrollmentId(studentId, courseId), { id: enrollmentId(studentId, courseId), studentId, courseId, at: '' });
  };
  const map = await kvGet<Record<string, string[]>>('enrollments', {});
  for (const [studentId, courses] of Object.entries(map || {})) for (const courseId of courses || []) add(studentId, courseId);
  const courses = await kvGet<string[]>('enroll-course-ids', []);
  await Promise.all((courses || []).map(async (courseId) => {
    const count = await kvGet<number | null>(`enroll-count:${courseId}`, null);
    // Read one batch past the counter too: the old code could lose a counter update.
    const batches = Math.ceil((typeof count === 'number' ? count : 0) / ROSTER_BATCH) + 1;
    const rosters = await Promise.all(Array.from({ length: batches }, (_, index) => kvGet<string[]>(`enroll-roster:${courseId}:${index}`, [])));
    for (const studentId of rosters.flat()) add(studentId, courseId);
  }));
  const dates = await kvGet<Record<string, Record<string, string>>>('enrollment-dates', {});
  const list = [...pairs.values()];
  // With Supabase all enrollment times come in a few requests instead of one per enrollment.
  const times = await kvGetPrefix<string | null>('enroll-at:');
  for (let start = 0; start < list.length; start += 25) {
    await Promise.all(list.slice(start, start + 25).map(async (record) => {
      const key = `enroll-at:${record.studentId}:${record.courseId}`;
      const saved = times ? times.get(key) : await kvGet<string | null>(key, null);
      record.at = saved || dates?.[record.studentId]?.[record.courseId] || '';
    }));
  }
  return list;
}

const enrollments = defineCollection<EnrollmentRecord>({
  name: 'enrollments', blobKey: 'enrollment-records', order: 'oldest-first',
  studentId: (row) => row.studentId, courseId: (row) => row.courseId,
  legacy: legacyEnrollmentRecords,
});

export async function enrollmentCount(courseId: string) {
  return enrollments.count({ courseId });
}

export async function courseIsFull(courseId: string) {
  return (await enrollmentCount(courseId)) >= COURSE_ENROLLMENT_CAP;
}

export async function getEnrollments(studentId: string): Promise<string[]> {
  // The admin's demo student sees every course, without paying and without joining any roster.
  const demo = await import('@/lib/demo-student');
  if (await demo.isDemoStudentId(studentId)) return demo.allCourseIds();
  return (await enrollments.list({ studentId })).map((row) => row.courseId);
}

/** The saved enrollment of one student in one course, or null. */
export async function getEnrollment(studentId: string, courseId: string) {
  return enrollments.get(enrollmentId(studentId, courseId));
}

/** Records when an older enrollment began, where that was not saved at the time. */
export async function setEnrollmentDate(studentId: string, courseId: string, at: string) {
  await enrollments.update(enrollmentId(studentId, courseId), (row) => (row && !row.at ? { ...row, at } : undefined));
}

export async function grantEnrollment(studentId: string, courseId: string) {
  if (await enrollments.get(enrollmentId(studentId, courseId))) return;
  if ((await enrollmentCount(courseId)) >= COURSE_ENROLLMENT_CAP) {
    throw new Error('This course is full. 100,000 students are already enrolled.');
  }
  // Saving the same student and course twice keeps the first enrollment and its date.
  await enrollments.update(enrollmentId(studentId, courseId), (row) => (row ? undefined : { id: enrollmentId(studentId, courseId), studentId, courseId, at: new Date().toISOString() }));
}

export async function revokeEnrollment(studentId: string, courseId: string) {
  await enrollments.remove(enrollmentId(studentId, courseId));
}

export async function allEnrollments(): Promise<Record<string, string[]>> {
  const map: Record<string, string[]> = {};
  for (const row of await enrollments.list()) (map[row.studentId] ||= []).push(row.courseId);
  return map;
}
