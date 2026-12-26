import { notFound } from 'next/navigation';
import { getCourseById } from '@/lib/db';
import CheckoutPageClient from '@/components/checkout/CheckoutPageClient';
import { coursesHiddenFromViewer } from '@/lib/course-visibility';
import { getFallbackCourseData } from '@/lib/progress';
import { featuredCourses } from '@/lib/data';
import type { CourseSchema } from '@/types/course';

interface PageProps {
  params: Promise<{ courseId: string }>;
  searchParams?: Promise<{ status?: string }>;
}

export default async function CheckoutPage(props: PageProps) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { courseId } = params;

  let course: CourseSchema | null = null;

  try {
    course = await getCourseById(courseId);
  } catch {
    // fallback if firestore demo mode
  }

  if (!course) {
    // Only the built-in catalogue courses have offline fallbacks; anything else is a 404.
    course = featuredCourses.some((c) => c.id === courseId) ? getFallbackCourseData(courseId) : null;
  }

  // A hidden course cannot be bought. Someone coming back from the payment page still sees the result.
  if (!course || (!searchParams?.status && (await coursesHiddenFromViewer()).has(courseId))) {
    notFound();
  }

  return <CheckoutPageClient course={course} paymentStatus={searchParams?.status} />;
}
