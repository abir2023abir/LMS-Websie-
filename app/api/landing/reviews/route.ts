import { NextResponse } from 'next/server';
import { sampleReviews } from '@/lib/sample-content';
import { publishedReviews, REVIEW_PAGES } from '@/lib/reviews';

export const dynamic = 'force-dynamic';

// Verified reviews with the learner's permission, managed in Admin → Landing Page CMS → Reviews.
export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const page = REVIEW_PAGES.find((item) => item === params.get('page')) || 'home';
    const saved = (await publishedReviews(page, params.get('courseId') || '')).map((review) => ({
      id: review.id,
      title: review.title || 'A Better Learning Experience',
      name: review.name,
      role: review.role,
      text: review.text,
      rating: review.rating,
    }));
    // During review an empty part shows labelled sample cards instead.
    const reviews = saved.length ? saved : await sampleReviews(page);
    return NextResponse.json({ success: true, reviews });
  } catch {
    return NextResponse.json({ success: false, reviews: [] }, { status: 503 });
  }
}
