import Link from 'next/link';
import { Check, ChevronRight } from 'lucide-react';
import PicturePanel from '@/components/bookkeeping/industry/PicturePanel';
import { industryHeroPicture } from '@/lib/bookkeeping/pictures';
import type { IndustryContent } from '@/lib/bookkeeping/types';

/** Section 01: headline, ticked points and the consultation button beside the picture. */
export default function IndustryHero({ industry, consultHref, selectHref }: { industry: IndustryContent; consultHref: string; selectHref: string }) {
  const { hero } = industry;
  return (
    <section className="bg-gradient-to-b from-[#FACC15] via-[#FACC15] to-[#EAB308] px-4 pb-8 pt-28 sm:px-6 sm:pb-16 sm:pt-32 lg:pt-36">
      <div className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-[11px] font-bold text-[#111827]/70 sm:text-xs">
            <li><Link href="/" className="inline-flex min-h-8 items-center hover:text-[#111827]">Home</Link></li>
            <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
            <li><Link href="/bookkeeping" className="inline-flex min-h-8 items-center hover:text-[#111827]">Bookkeeping Services</Link></li>
            <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
            <li><Link href={selectHref} className="inline-flex min-h-8 items-center hover:text-[#111827]">Select Industry</Link></li>
            <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
            <li aria-current="page" className="text-[#111827]">{industry.name}</li>
          </ol>
        </nav>
        <div className="mt-3 grid items-center gap-5 sm:mt-6 sm:gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            {hero.eyebrow && <p className="text-xs font-extrabold tracking-[0.16em] text-[#111827]/70">{hero.eyebrow}</p>}
            <h1 className="mt-3 max-w-2xl font-display text-[1.75rem] font-extrabold leading-tight tracking-tight sm:text-5xl">{hero.title}</h1>
            <p className="mt-3 max-w-xl text-[13px] font-medium leading-relaxed text-[#111827]/80 sm:mt-4 sm:text-base">{hero.description}</p>
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:mt-6 sm:block sm:space-y-2.5">
              {hero.bullets.map((point) => (
                <li key={point} className="flex items-start gap-1.5 text-xs font-semibold sm:gap-2 sm:text-sm">
                  <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={3} />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <Link href={consultHref} className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-[#111827] px-6 text-sm font-extrabold text-white shadow-lg shadow-black/15 transition hover:bg-black sm:mt-8">{hero.ctaLabel}</Link>
            <p className="mt-2 max-w-sm text-xs font-semibold text-[#111827]/70">{hero.ctaNote}</p>
          </div>
          <div>
            <PicturePanel slug={industry.slug} note={hero.imageNote} src={industryHeroPicture(industry.slug)} sizes="(max-width: 1024px) 90vw, 450px" priority className={`mx-auto w-full max-w-md rounded-[28px] border-4 border-white/60 shadow-2xl ${hero.dashboard ? 'aspect-[3/1] sm:aspect-[16/9]' : 'aspect-[2/1] sm:aspect-[4/5]'}`} />
            {hero.dashboard && (
              <div className="mx-auto mt-3 w-full max-w-md rounded-3xl bg-white p-4 shadow-xl sm:mt-4 sm:p-5">
                <h2 className="font-display text-sm font-extrabold sm:text-base">{hero.dashboard.title}</h2>
                <ul className="mt-3 grid grid-cols-2 gap-2">
                  {hero.dashboard.items.map((item) => (
                    <li key={item} className="rounded-xl border border-slate-200 bg-[#f5f7fa] px-2.5 py-2 text-xs font-bold text-slate-700">{item}</li>
                  ))}
                </ul>
                <p className="mt-3 text-[11px] leading-relaxed text-slate-500">{hero.dashboard.note}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
