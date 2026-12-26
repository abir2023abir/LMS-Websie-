/**
 * Test and demo courses that visitors must not see. They were made while the site was being built and stay
 * hidden until someone presses "Publish Course" on them in the panel: a course_settings row saved after
 * HIDDEN_SINCE always wins. Nothing is deleted, and enrolled students keep their classroom.
 */
const TEST_COURSE_IDS = new Set([
  'cmxbwgv1ildcai6', // dfafdsfsadagrgrsf
  'cmwuqd0ydylmdjp', // hello there
  'cmwhinotuno3zki', // sufian
  'cmwhimubuodadzb', // abirrr
  'cmwhijmfaiqrzn2', // abir
  'cmwhidu0768i4k6', // abir
  'cmwuqxurbqsn35s', // DEMO COURSE — Accounting Fundamentals
  'cmwuqwpsdq8i74k', // DEMO COURSE — Excel for Business Records
  'cmwuquqfa3muv4t', // DEMO COURSE — Bookkeeping Basics
  'democoursebookkeeping01',
  'democoursefinancelive02',
  'democourseexceloffice03',
]);
const HIDDEN_SINCE = Date.parse('2026-12-26T14:40:00Z');

export const testCourseIds = () => [...TEST_COURSE_IDS];

/** True while a test course is still hidden; `savedAt` is when its settings were last saved, if ever. */
export function isHiddenTestCourse(courseId: string, savedAt?: string | null): boolean {
  if (!TEST_COURSE_IDS.has(courseId)) return false;
  const at = Date.parse(savedAt || '');
  return !Number.isFinite(at) || at <= HIDDEN_SINCE;
}
