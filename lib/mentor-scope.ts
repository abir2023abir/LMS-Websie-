import { NextResponse } from 'next/server';
import { isAdminSession } from '@/lib/admin-guard';
import { listCourseSettings } from '@/lib/accounts';
import { coursesAssistedBy } from '@/lib/course-assistants';
import { getCoursesByInstructor } from '@/lib/db';
import { currentProfile } from '@/lib/user-session';

/**
 * The courses a signed-in mentor may work on: courses assigned to them by the admin (as mentor
 * or mentor assistant), plus courses they created. Returns null for the admin, who sees everything.
 */
export async function mentorCourseScope(): Promise<Set<string> | null> {
  if ((await isAdminSession())) return null;
  const profile = await currentProfile();
  if (!profile) return new Set();
  const email = profile.email.toLowerCase();
  const [settings, own, assisted] = await Promise.all([listCourseSettings(), getCoursesByInstructor(profile.id), coursesAssistedBy(email)]);
  const ids = new Set<string>([...own.map((course) => course.id).filter((id): id is string => Boolean(id)), ...assisted]);
  for (const row of settings) {
    if (row.mentor_email && row.mentor_email.toLowerCase() === email) ids.add(row.course_id);
  }
  return ids;
}

export const inScope = (scope: Set<string> | null, courseId: string) => scope === null || scope.has(courseId);

export const outOfScope = (message = 'This course is not assigned to you.') => ({ success: false, message });

/** A 403 response unless the admin, or a mentor this course belongs to, is signed in. */
export async function courseAccessDenied(courseId: string) {
  if (inScope(await mentorCourseScope(), courseId)) return null;
  return NextResponse.json(outOfScope(), { status: 403 });
}

/** A 403 response unless the admin session is signed in (instructor permissions never reach this). */
export async function adminOnly(message = 'Only the admin can do this.') {
  return (await isAdminSession()) ? null : NextResponse.json({ success: false, message }, { status: 403 });
}
