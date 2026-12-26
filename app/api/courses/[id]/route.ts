import { NextResponse } from 'next/server';
import { coursesHiddenFromViewer } from '@/lib/course-visibility';
import { deleteCourse, getCourseById } from '@/lib/db';
import { isAdminSession, requireAdmin, requireAdminWrite } from '@/lib/admin-guard';
import { currentProfile } from '@/lib/user-session';

export const dynamic = 'force-dynamic';

// One course by ID, for client pages. A hidden course reads as not found, except for staff and enrolled students.
export async function GET(_request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const [course, hidden] = await Promise.all([getCourseById(params.id), coursesHiddenFromViewer()]);
  if (!course || hidden.has(params.id)) return NextResponse.json({ success: false, message: 'Course not found.' }, { status: 404 });
  return NextResponse.json({ success: true, course });
}

// Admin only: remove a course.
export async function DELETE(_request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const denied = await requireAdminWrite('Courses');
  if (denied) return denied;
  // An instructor may delete only a course they created; the admin may delete any.
  if (!(await isAdminSession())) {
    const [profile, course] = await Promise.all([currentProfile(), getCourseById(params.id)]);
    if (!profile || !course || course.instructorId !== profile.id) {
      return NextResponse.json({ success: false, message: 'Only the admin or the instructor who made this course can delete it.' }, { status: 403 });
    }
  }
  await deleteCourse(params.id);
  return NextResponse.json({ success: true });
}
