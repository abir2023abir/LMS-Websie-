import Link from 'next/link';
import { BadgeCheck, CalendarDays, CheckCircle2, Clock3, FileBarChart, FolderCheck, LifeBuoy, Tags, UserRoundCheck, Video, type LucideIcon } from 'lucide-react';
import AccentHeading from '@/components/bookkeeping/industry/AccentHeading';
import IndustryProfiles from '@/components/bookkeeping/industry/IndustryProfiles';
import type { IndustryContent } from '@/lib/bookkeeping/types';

const SUPPORT_ICONS: LucideIcon[] = [UserRoundCheck, FolderCheck, Tags, FileBarChart, LifeBuoy, BadgeCheck];

/** Section 03: who the page is for. */
export function IndustryIntro({ industry }: { industry: IndustryContent }) {
  const { intro } = industry;
  return (
    <section className="bg-[#f5f7fa] px-4 py-10 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl">{intro.heading}</h2>
          {intro.tagline && <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#A16207] sm:mt-3">{intro.tagline}</p>}
          {intro.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-2 text-[13px] leading-relaxed text-slate-600 sm:mt-3 sm:text-base">{paragraph}</p>
          ))}
        </div>
        <IndustryProfiles slug={industry.slug} profiles={intro.profiles} />
      </div>
    </section>
  );
}

/** Section 04: what the client receives, five cards on a cream band. */
export function IndustrySupport({ industry }: { industry: IndustryContent }) {
  const { support } = industry;
  const columns = support.items.length === 4 ? 'lg:grid-cols-4' : support.items.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-3';
  return (
    <section className="border-t border-slate-200 bg-[#FBF6E6] px-4 py-10 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#A16207]">
            <span aria-hidden="true">~ </span>{support.eyebrow}<span aria-hidden="true"> ~</span>
          </p>
          <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            <AccentHeading text={support.heading} highlight={support.highlight} />
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-600 sm:mt-3 sm:text-base">{support.description}</p>
        </div>
        <ul className={`mt-5 grid grid-cols-2 gap-2.5 sm:mt-10 sm:gap-4 md:grid-cols-3 ${columns}`}>
          {support.items.map((item, index) => {
            const Icon = SUPPORT_ICONS[index % SUPPORT_ICONS.length];
            return (
              <li key={item.title} className="rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-sm last:odd:col-span-2 sm:p-5 md:last:odd:col-span-1">
                <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#A16207] sm:h-9 sm:w-9"><Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" /></span>
                <h3 className="mt-3 font-display text-[13px] font-extrabold leading-snug sm:mt-4 sm:text-[15px]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-snug text-slate-600 sm:text-[13px] sm:leading-relaxed">{item.detail}</p>
              </li>
            );
          })}
        </ul>
        {support.note && <p className="mx-auto mt-5 max-w-3xl text-center text-xs leading-relaxed text-slate-500 sm:mt-8 sm:text-sm">{support.note}</p>}
      </div>
    </section>
  );
}

/** Section 07: the bookkeeping principle on a dark band. */
export function IndustryPrinciple({ industry }: { industry: IndustryContent }) {
  const { principle } = industry;
  return (
    <section className="bg-[#111827] px-5 py-12 text-center text-white sm:px-6 sm:py-20">
      <figure className="mx-auto max-w-3xl">
        <p className="flex items-center justify-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#FACC15] sm:text-xs">
          <span aria-hidden="true">~</span><span>Bookkeeping Principle</span><span aria-hidden="true">~</span>
        </p>
        <blockquote className="mt-5 border-l-[3px] border-[#FACC15] pl-4 sm:mt-6 sm:pl-8">
          <p className="text-balance font-display text-xl font-extrabold leading-snug sm:text-4xl sm:leading-tight">
            <span aria-hidden="true">“</span><span>{principle.quote}</span><span aria-hidden="true">”</span>
          </p>
          {principle.author && <p className="mt-3 text-sm font-semibold text-slate-300"><span aria-hidden="true">— </span><span>{principle.author}</span></p>}
        </blockquote>
        <figcaption className="mt-6 text-sm font-bold text-white sm:mt-8" data-no-translate>Career Bridge.Studio</figcaption>
        {principle.followUp && <p className="mx-auto mt-3 max-w-xl text-[13px] leading-relaxed text-slate-300 sm:text-base">{principle.followUp}</p>}
      </figure>
    </section>
  );
}

/** Section 08: industry-specific consultation information. */
export function IndustryConsultation({ industry, consultHref }: { industry: IndustryContent; consultHref: string }) {
  const facts = [
    { icon: Clock3, text: '30 minutes' },
    { icon: Video, text: 'Google Meet / Online Meeting' },
    { icon: CheckCircle2, text: 'Link after confirmation' },
  ];
  return (
    <section id="consultation" className="scroll-mt-28 bg-white px-4 py-10 sm:px-6 sm:py-16">
      <div className="mx-auto flex max-w-3xl flex-col items-center rounded-3xl bg-[#111827] p-6 text-center text-white sm:p-10">
        <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FACC15] text-[#111827]"><CalendarDays className="h-6 w-6" /></span>
        <p className="mt-4 text-xs font-extrabold tracking-[0.16em] text-[#FACC15]">TALK WITH OUR TEAM</p>
        <h2 className="mt-2 max-w-xl font-display text-xl font-extrabold leading-snug sm:text-3xl">{industry.consultation.title}</h2>
        <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-slate-300 sm:mt-3 sm:text-base">{industry.consultation.description}</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-200 sm:text-sm">
          {facts.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-1.5"><Icon aria-hidden="true" className="h-4 w-4 text-[#FACC15]" /><span>{text}</span></li>
          ))}
        </ul>
        <Link href={consultHref} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#FACC15] px-7 text-sm font-extrabold text-[#111827] transition hover:bg-[#EAB308] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto">Book a Consultation</Link>
      </div>
    </section>
  );
}
