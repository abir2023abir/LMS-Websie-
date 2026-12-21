import { kvGet, kvList, kvSet, withLock } from '@/lib/kv-store';
import { EDUCATION_STATUSES, RELATIONS, type EnrollmentDetails } from '@/lib/enrollment-form-fields';

export type EnrollmentForm = EnrollmentDetails & {
  studentId: string;
  /** The account's sign-in email (the form's email may differ). */
  accountEmail: string;
  courseId: string;
  courseTitle: string;
  submittedAt: string;
};

// Old installs kept every form in this one list and cut it off at 20,000, which erased the oldest
// students' personal details. It is now only read; each student has their own record.
const KEY = 'enrollment-forms';
const STUDENT_FORMS = 'enrollment-form-s:';
const clean = (value: unknown, max: number) => String(value ?? '').trim().slice(0, max);
const phoneOk = (value: string) => /^\+?\d{10,15}$/.test(value.replace(/[\s-]/g, ''));
const emailOk = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const sameForm = (a: EnrollmentForm, b: EnrollmentForm) => a.studentId === b.studentId && a.courseId === b.courseId;
const newest = (a: EnrollmentForm, b: EnrollmentForm) => String(b.submittedAt).localeCompare(String(a.submittedAt));

function mergeForms(current: EnrollmentForm[], legacy: EnrollmentForm[]) {
  return [...current, ...legacy.filter((old) => !current.some((form) => sameForm(form, old)))].sort(newest);
}

/** One student's forms, or (admin) the forms of the most recently active students. */
export async function listEnrollmentForms(studentId?: string): Promise<EnrollmentForm[]> {
  const legacyList = await kvGet<EnrollmentForm[]>(KEY, []);
  const legacy = Array.isArray(legacyList) ? legacyList : [];
  if (studentId) {
    const mine = await kvGet<EnrollmentForm[]>(`${STUDENT_FORMS}${studentId}`, []);
    return mergeForms(Array.isArray(mine) ? mine : [], legacy.filter((form) => form.studentId === studentId));
  }
  const shards = await kvList<EnrollmentForm[]>(STUDENT_FORMS, 10000);
  return mergeForms(shards.filter(Array.isArray).flat(), legacy);
}

/** Checks one submitted form; throws a message the student can act on. */
export function cleanDetails(input: Record<string, unknown>, paid: boolean): EnrollmentDetails {
  const details: EnrollmentDetails = {
    fullName: clean(input.fullName, 120),
    phone: clean(input.phone, 20),
    email: clean(input.email, 160).toLowerCase(),
    birthDate: /^\d{4}-\d{2}-\d{2}$/.test(clean(input.birthDate, 10)) ? clean(input.birthDate, 10) : '',
    guardianName: clean(input.guardianName, 120),
    relation: clean(input.relation, 40),
    guardianPhone: clean(input.guardianPhone, 20),
    guardianEmail: clean(input.guardianEmail, 160).toLowerCase(),
    guardianAccess: input.guardianAccess === true,
    educationStatus: clean(input.educationStatus, 40),
    classYear: clean(input.classYear, 80),
    institution: clean(input.institution, 160),
    studentRoll: clean(input.studentRoll, 60),
    learningSituation: clean(input.learningSituation, 2000),
    facebook: clean(input.facebook, 200),
    instagram: clean(input.instagram, 200),
    linkedin: clean(input.linkedin, 200),
    otherSocial: clean(input.otherSocial, 200),
    paymentMethod: paid ? clean(input.paymentMethod, 40) : '',
    paymentReference: paid ? clean(input.paymentReference, 40).toUpperCase() : '',
    consent: input.consent === true,
  };
  if (details.fullName.length < 2) throw new Error('Write the student’s full name.');
  if (!phoneOk(details.phone)) throw new Error('Write a correct phone number for the student.');
  if (!emailOk(details.email)) throw new Error('Write a correct email address for the student.');
  if (details.guardianName.length < 2) throw new Error('Write the guardian’s name.');
  if (!(RELATIONS as readonly string[]).includes(details.relation)) throw new Error('Select the guardian’s relation.');
  if (!phoneOk(details.guardianPhone)) throw new Error('Write a correct phone number for the guardian.');
  if (details.guardianEmail && !emailOk(details.guardianEmail)) throw new Error('Write a correct guardian email, or leave it empty.');
  if (!(EDUCATION_STATUSES as readonly string[]).includes(details.educationStatus)) throw new Error('Select the educational status.');
  if (paid && !details.paymentMethod) throw new Error('Select a payment method.');
  if (!details.consent) throw new Error('Tick the box to confirm that the information is correct.');
  return details;
}

/** One form per student and course; sending it again replaces the earlier one. Only this student's record changes. */
export async function saveEnrollmentForm(form: EnrollmentForm) {
  const key = `${STUDENT_FORMS}${form.studentId}`;
  await withLock(key, async () => {
    const mine = await listEnrollmentForms(form.studentId);
    await kvSet(key, [form, ...mine.filter((item) => !sameForm(item, form))].slice(0, 100));
  });
}
