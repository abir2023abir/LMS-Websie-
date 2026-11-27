'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import PicturePanel from '@/components/bookkeeping/industry/PicturePanel';
import type { IndustryProfile } from '@/lib/bookkeeping/types';

/** Section 03 cards. Phones show them two by two; an opened card takes the whole width. */
export default function IndustryProfiles({ slug, profiles }: { slug: string; profiles: IndustryProfile[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="mt-5 grid grid-flow-row-dense grid-cols-2 gap-2.5 sm:mt-10 md:grid-flow-row md:grid-cols-3 md:gap-5">
      {profiles.map((profile, index) => {
        const expanded = open === profile.title;
        const lastAlone = profiles.length % 2 === 1 && index === profiles.length - 1;
        return (
          <article key={profile.title} className={`flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:rounded-3xl ${expanded || lastAlone ? 'col-span-2 md:col-span-1' : ''}`}>
            <PicturePanel slug={slug} note={profile.imageNote} className={lastAlone ? 'aspect-[4/1] md:aspect-video' : 'aspect-video'} />
            <div className="flex flex-1 flex-col p-2.5 sm:p-6">
              <h3 className="font-display text-sm font-extrabold leading-snug sm:text-lg">{profile.title}</h3>
              <p className={`mt-1.5 text-xs leading-snug text-slate-600 sm:mt-2 sm:text-sm sm:leading-relaxed ${expanded ? '' : 'max-md:line-clamp-3'}`}>{profile.summary}</p>
              <div className={`${expanded ? 'block' : 'hidden'} md:block`}>
                <p className="mt-3 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#A16207] sm:mt-5">Financial Profile</p>
                <ul className="mt-2 space-y-1.5 sm:space-y-2">
                  {profile.points.map((point) => (
                    <li key={point} className="flex items-start gap-1.5 text-xs text-slate-700 sm:gap-2 sm:text-sm">
                      <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" strokeWidth={2.5} />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 border-t border-slate-100 pt-3 text-xs font-bold sm:mt-5 sm:text-sm">{profile.bestFor}</p>
              </div>
              <button type="button" onClick={() => setOpen(expanded ? null : profile.title)} aria-expanded={expanded} className="mt-auto min-h-9 self-start pt-1 text-[11px] font-extrabold underline md:hidden">
                {expanded ? 'See Less' : 'Read More'}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
