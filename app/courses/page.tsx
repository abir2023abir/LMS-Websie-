import type { Metadata } from 'next';
import CoursesCatalog from '@/components/courses/CoursesCatalog';
import { getHero } from '@/lib/heroes';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'All Courses — Career Bridge.Studio',
  description: 'Structured courses in accounting, business and digital skills, with live programmes and orientation sessions.',
};

export default async function CoursesPage() {
  return <CoursesCatalog hero={await getHero('courses')} />;
}
