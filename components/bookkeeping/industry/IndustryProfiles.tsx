'use client';

import { useState } from 'react';
import { Briefcase, Check } from 'lucide-react';
import AccentHeading, { lastWords } from '@/components/bookkeeping/industry/AccentHeading';
import PicturePanel, { INDUSTRY_ICONS } from '@/components/bookkeeping/industry/PicturePanel';
import { industryCardPicture } from '@/lib/bookkeeping/pictures';
import type { IndustryProfile } from '@/lib/bookkeeping/types';

const ACCENT = 'text-[#1F58C0]';

/**
 * Section 03 cards: a picture with a small icon tile, a two-tone title, a short text, a tick list and a
 * closing line. Phones show them two by two; an opened card takes the whole width.
 */
export default function IndustryProfiles({ slug, profiles }: { slug: string; profiles: IndustryProfile[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const Icon = INDUSTRY_ICONS[slug] || Briefcase;
  return (
    <div className="mt-5 grid grid-flow-row-dense grid-cols-2 gap-2.5 sm:mt-10 md:grid-flow-row md:grid-cols-3 md:gap-6">
      {profiles.map((profile, index) => {
        const expanded = open === profile.title;
        const lastAlone = profiles.length % 2 === 1 && index === profiles.length - 1;
        return (
          <article key={profile.title} className={`flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,37,87,0.06)] sm:rounded-2xl ${expanded || lastAlone ? 'col-span-2 md:col-span-1' : ''}`}>
            <div className="relative">
              <PicturePanel slug={slug} note={profile.imageNote} src={industryCardPicture(slug, index)} sizes="(max-width: 768px) 100vw, 33vw" className={lastAlone ? 'aspect-[4/1] md:aspect-[16/9]' : 'aspect-[16/9]'} />
              <span aria-hidden="true" className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#1F58C0] shadow-md sm:left-3 sm:top-3 sm:h-9 sm:w-9">
                <Icon className="h-3.5 w-3.5 sm:h-[18px] sm:w-[18px]" />
              </span>
            </div>
            <div className="flex flex-1 flex-col p-3 sm:p-6">
              <h3 className="font-display text-sm font-extrabold leading-snug text-[#111827] sm:text-xl">
                <AccentHeading text={profile.title} highlight={lastWords(profile.title, 2)} accent={ACCENT} />
              </h3>
              <p className={`mt-1.5 text-xs leading-snug text-slate-600 sm:mt-3 sm:text-sm sm:leading-relaxed ${expanded ? '' : 'max-md:line-clamp-3'}`}>{profile.summary}</p>
              <div className={`${expanded ? 'block' : 'hidden'} md:block`}>
                <ul className="mt-3 space-y-2 sm:mt-5 sm:space-y-3">
                  {profile.points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-xs leading-snug text-slate-700 sm:gap-2.5 sm:text-sm">
                      <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#1F58C0] sm:mt-2" />
                      <span aria-hidden="true" className="mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#E1F1EE] text-[#1F7A6B] sm:h-[18px] sm:w-[18px]"><Check className="h-3 w-3" strokeWidth={3} /></span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 border-t border-slate-200 pt-3 text-xs font-bold text-[#111827] sm:mt-5 sm:pt-4 sm:text-[13px]">{profile.bestFor}</p>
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
