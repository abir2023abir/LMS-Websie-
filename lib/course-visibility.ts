import { listCourseSettings } from '@/lib/accounts';
import { getEnrollments } from '@/lib/payments';
import { testCourseIds } from '@/lib/test-courses';
import { currentProfile, staffIdentity } from '@/lib/user-session';

/** Ids of the courses this visitor may not see: hidden or archived ones, except for staff and for students enrolled in them. */
export async function coursesHiddenFromViewer(): Promise<Set<string>> {
  if (await staffIdentity()) return new Set();
  // If the settings cannot be read, the known test courses still stay hidden.
  const hidden = await listCourseSettings()
    .then((rows) => rows.filter((row) => row.visibility !== 'published').map((row) => row.course_id))
    .catch(testCourseIds);
  if (!hidden.length) return new Set();
  const profile = await currentProfile();
  const enrolled = new Set(profile ? await getEnrollments(profile.id) : []);
  return new Set(hidden.filter((id) => !enrolled.has(id)));
}
