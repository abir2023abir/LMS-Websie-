import { getSuccessStories } from '@/lib/cms-db';
import { sampleStories } from '@/lib/sample-content';
import FadeOnView from '@/components/ui/FadeOnView';
import SuccessStoryGrid from '@/components/landing/SuccessStoryGrid';

/**
 * Client layout, section 07: business advice videos. They are the Success Stories marked
 * "Bookkeeping page" in Admin → Landing Page CMS; the caption is the topic. Hidden until one exists
 * (or, during review, shown with sample videos).
 */
export default async function BusinessInsights() {
  const saved = (await getSuccessStories().catch(() => [])).filter((story) => story.page === 'bookkeeping');
  const videos = saved.length ? saved : await sampleStories('bookkeeping');
  if (videos.length === 0) return null;

  return (
    <section className="bg-[#f5f7fa] px-4 py-10 sm:px-6 sm:py-20">
      <FadeOnView className="mx-auto max-w-6xl space-y-5 sm:space-y-10">
        <div className="mx-auto max-w-3xl space-y-3 text-center">
          <p className="text-xs font-extrabold tracking-[0.18em] text-[#A16207]">BUSINESS INSIGHTS &amp; ADVICE</p>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">Small Steps. Smart Business. Real Growth.</h2>
          <p className="text-[13px] leading-relaxed text-slate-600 sm:text-base">Explore practical business advice, financial insights, and expert guidance to help business owners make better decisions and grow their businesses.</p>
        </div>
        <SuccessStoryGrid
          stories={videos.map((video, index) => ({
            id: video.id || String(index),
            headline: video.headline,
            description: video.description,
            caption: video.caption,
            videoUrl: video.videoUrl,
            imageUrl: video.imageUrl,
            sample: saved.length === 0,
          }))}
        />
      </FadeOnView>
    </section>
  );
}
