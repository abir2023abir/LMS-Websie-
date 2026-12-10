import type { PaymentRecord, PaymentStatus } from '@/lib/payments';

/*
 * Payments and enrollments in their own Supabase tables (supabase/payments_enrollments.sql),
 * one row each, so two servers saving at once can never overwrite each other's data.
 * Until that file has been run, `paymentTablesReady()` is false and lib/payments.ts keeps
 * using the older app_kv storage.
 */

const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, '');
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);

/** Supabase answers at most this many rows per request, so longer lists are read page by page. */
const PAGE = 1000;

function headers(extra: Record<string, string> = {}): Record<string, string> {
  // New sb_secret_ keys are not JWTs and must only go in the apikey header.
  const legacyJwt = supabaseKey!.startsWith('eyJ');
  return {
    apikey: supabaseKey!,
    ...(legacyJwt ? { Authorization: `Bearer ${supabaseKey}` } : {}),
    'Content-Type': 'application/json',
    ...extra,
  };
}

export class DuplicateTransactionError extends Error {
  constructor() {
    super('This Transaction ID has already been submitted.');
  }
}

async function call(path: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${supabaseUrl}/rest/v1/${path}`, { ...init, headers: headers(init.headers as Record<string, string>), cache: 'no-store' }).catch(() => null);
  if (!res) throw new Error('Cannot reach Supabase. Check SUPABASE_URL.');
  if (res.status === 409) throw new DuplicateTransactionError();
  if (res.status === 401 || res.status === 403) throw new Error('Supabase rejected the key. Check SUPABASE_SERVICE_ROLE_KEY.');
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Supabase request failed (${res.status}) ${detail.slice(0, 200)}`);
  }
  return res;
}

async function json<T>(path: string, init: RequestInit = {}): Promise<T> {
  const text = await (await call(path, init)).text();
  return (text ? JSON.parse(text) : []) as T;
}

/** Every row of a query, read in pages of PAGE rows. `order` must make the order stable. */
async function all<T>(path: string): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const page = await json<T[]>(path, { headers: { Range: `${from}-${from + PAGE - 1}`, 'Range-Unit': 'items' } });
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

/* ── Is supabase/payments_enrollments.sql run yet? ── */
let ready = false;
let checkedAt = 0;
let checking: Promise<boolean> | null = null;

export async function paymentTablesReady(): Promise<boolean> {
  if (!supabaseConfigured) return false;
  if (ready) return true;
  if (Date.now() - checkedAt < 30_000) return false;
  checking ||= (async () => {
    try {
      const res = await fetch(`${supabaseUrl}/rest/v1/enrollments?select=student_id&limit=1`, { headers: headers(), cache: 'no-store' });
      const payments = await fetch(`${supabaseUrl}/rest/v1/payments?select=id&limit=1`, { headers: headers(), cache: 'no-store' });
      ready = res.ok && payments.ok;
      if (!ready) console.error('[payments] supabase/payments_enrollments.sql has not been run yet; using app_kv storage.');
    } catch {
      ready = false;
    } finally {
      checkedAt = Date.now();
      checking = null;
    }
    return ready;
  })();
  return checking;
}

/* ── Payments ── */
type PaymentRow = {
  id: string;
  student_id: string;
  student_name: string;
  student_email: string;
  course_id: string;
  course_title: string;
  amount: number | string;
  method: string;
  status: PaymentStatus;
  transaction_id: string;
  sender_number: string;
  screenshot: string;
  source: 'sslcommerz' | 'manual';
  created_at: string;
  updated_at: string;
};

const fromRow = (row: PaymentRow): PaymentRecord => ({
  id: row.id,
  studentId: row.student_id,
  studentName: row.student_name,
  studentEmail: row.student_email,
  courseId: row.course_id,
  courseTitle: row.course_title,
  amount: Number(row.amount) || 0,
  method: row.method,
  status: row.status,
  transactionId: row.transaction_id,
  senderNumber: row.sender_number,
  screenshot: row.screenshot,
  source: row.source,
  createdAt: new Date(row.created_at).toISOString(),
  updatedAt: new Date(row.updated_at).toISOString(),
});

const toRow = (record: PaymentRecord): PaymentRow => ({
  id: record.id,
  student_id: record.studentId,
  student_name: record.studentName,
  student_email: record.studentEmail,
  course_id: record.courseId,
  course_title: record.courseTitle,
  amount: record.amount,
  method: record.method,
  status: record.status,
  transaction_id: record.transactionId,
  sender_number: record.senderNumber,
  screenshot: record.screenshot,
  source: record.source,
  created_at: record.createdAt,
  updated_at: record.updatedAt,
});

const eq = (value: string) => `eq.${encodeURIComponent(value)}`;

export async function dbListPayments(): Promise<PaymentRecord[]> {
  return (await all<PaymentRow>('payments?select=*&order=created_at.desc,id.desc')).map(fromRow);
}

export async function dbPaymentById(id: string): Promise<PaymentRecord | null> {
  const rows = await json<PaymentRow[]>(`payments?select=*&id=${eq(id)}&limit=1`);
  return rows[0] ? fromRow(rows[0]) : null;
}

export async function dbPaymentByTransaction(source: PaymentRecord['source'], transactionId: string): Promise<PaymentRecord | null> {
  if (!transactionId) return null;
  const rows = await json<PaymentRow[]>(`payments?select=*&source=${eq(source)}&transaction_id=${eq(transactionId)}&limit=1`);
  return rows[0] ? fromRow(rows[0]) : null;
}

export async function dbPendingPayments(studentId: string): Promise<PaymentRecord[]> {
  return (await json<PaymentRow[]>(`payments?select=*&student_id=${eq(studentId)}&status=eq.pending&order=created_at.desc`)).map(fromRow);
}

/** Adds a new payment; a Transaction ID already used for the same source throws DuplicateTransactionError. */
export async function dbInsertPayment(record: PaymentRecord) {
  await call('payments', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(toRow(record)) });
}

/** Changes one payment row; only that row is written, so it cannot undo another server's change to a different payment. */
export async function dbUpdatePayment(record: PaymentRecord) {
  const { id, created_at: _created, ...patch } = toRow(record);
  void _created;
  await call(`payments?id=${eq(id)}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(patch) });
}

export async function dbDeletePayment(id: string) {
  await call(`payments?id=${eq(id)}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
}

/* ── Enrollments ── */
export async function dbStudentCourses(studentId: string): Promise<string[]> {
  return (await all<{ course_id: string }>(`enrollments?select=course_id&student_id=${eq(studentId)}&order=enrolled_at.asc,course_id.asc`)).map((row) => row.course_id);
}

export async function dbEnrollmentCount(courseId: string): Promise<number> {
  const res = await call(`enrollments?select=student_id&course_id=${eq(courseId)}`, { method: 'HEAD', headers: { Prefer: 'count=exact' } });
  const total = Number((res.headers.get('content-range') || '').split('/')[1]);
  return Number.isFinite(total) ? total : 0;
}

/** Enrolls in one locked step in the database. Returns 'enrolled', 'already' or 'full'. */
export async function dbEnroll(studentId: string, courseId: string, cap: number): Promise<'enrolled' | 'already' | 'full'> {
  const result = await json<string>('rpc/enroll_student', {
    method: 'POST',
    body: JSON.stringify({ p_student_id: studentId, p_course_id: courseId, p_cap: cap }),
  });
  if (result !== 'enrolled' && result !== 'already' && result !== 'full') throw new Error(`Unexpected enrollment result: ${String(result)}`);
  return result;
}

export async function dbRevoke(studentId: string, courseId: string) {
  await call(`enrollments?student_id=${eq(studentId)}&course_id=${eq(courseId)}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
}

export async function dbEnrolledAt(studentId: string, courseId: string): Promise<number | null> {
  const rows = await json<{ enrolled_at: string }[]>(`enrollments?select=enrolled_at&student_id=${eq(studentId)}&course_id=${eq(courseId)}&limit=1`);
  const at = Date.parse(rows[0]?.enrolled_at || '');
  return Number.isFinite(at) ? at : null;
}

export async function dbAllEnrollments(): Promise<Record<string, string[]>> {
  const map: Record<string, string[]> = {};
  for (const row of await all<{ student_id: string; course_id: string }>('enrollments?select=student_id,course_id&order=student_id.asc,course_id.asc')) {
    (map[row.student_id] ||= []).push(row.course_id);
  }
  return map;
}
