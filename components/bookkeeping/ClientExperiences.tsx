'use client';

import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import SampleBadge from '@/components/ui/SampleBadge';

type Review = { id: string; name: string; role: string; text: string; rating: number | null; sample?: boolean };

/**
 * Client layout, section 06: verified client reviews marked "Bookkeeping page" in
 * Admin → Landing Page CMS → Reviews. Hidden until at least one is published.
 */
export default function ClientExperiences() {
  const [reviews, setReviews] = useState<Review[]>([]);

  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let active = true;
    fetch('/api/landing/reviews?page=bookkeeping', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (active) setReviews(Array.isArray(data?.reviews) ? data.reviews : []); })
      .catch(() => undefined);
    return () => { active = false; };
  }, []);

  if (reviews.length === 0) return null;

  const shown = reviews.slice(0, 4);
  const review = shown[current] ?? shown[0];

  return (
    <section className="bg-[#111827] px-5 py-12 text-center text-white sm:px-6 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <h2 className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#FACC15] sm:text-xs">
          <span aria-hidden="true">~</span><span>Client Experiences</span><span aria-hidden="true">~</span>
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-[13px] leading-relaxed text-slate-300 sm:text-sm">Our clients&apos; experiences help us understand and improve the quality of our bookkeeping support.</p>
        <figure aria-live="polite">
          {review.sample && <SampleBadge className="mt-4" />}
          {review.rating && (
            <div className="mt-5 flex justify-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
              {Array.from({ length: review.rating }).map((_, index) => <Star key={index} aria-hidden="true" className="h-4 w-4 fill-[#FACC15] text-[#FACC15]" />)}
            </div>
          )}
          <blockquote className="mt-5 border-l-[3px] border-[#FACC15] pl-4 sm:mt-6 sm:pl-8">
            <p className={`text-balance break-words font-display font-extrabold leading-snug ${review.text.length > 160 ? 'text-base sm:text-2xl' : 'text-xl sm:text-4xl sm:leading-tight'}`}>“{review.text}”</p>
          </blockquote>
          <figcaption className="mt-6 break-words text-sm sm:mt-8">
            <span className="font-bold text-white">{review.name}</span>
            {review.role && <span className="text-slate-400"> · {review.role}</span>}
          </figcaption>
        </figure>
        {shown.length > 1 && (
          <div className="mt-4 flex justify-center">
            {shown.map((item, index) => (
              <button key={item.id} type="button" onClick={() => setCurrent(index)} aria-label={`Show review ${index + 1}`} aria-current={item.id === review.id} className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]">
                <span className={`h-2 rounded-full transition-all ${item.id === review.id ? 'w-6 bg-[#FACC15]' : 'w-2 bg-white/30'}`} />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
