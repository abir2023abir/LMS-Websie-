import Link from 'next/link';
import { BadgeCheck, CalendarDays, CheckCircle2, Clock3, FileBarChart, FolderCheck, LifeBuoy, Tags, UserRoundCheck, Video, type LucideIcon } from 'lucide-react';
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

/** Section 04: what the client receives. */
export function IndustrySupport({ industry }: { industry: IndustryContent }) {
  const { support } = industry;
  return (
    <section className="bg-white px-4 py-10 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#A16207]">{support.eyebrow}</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-4xl">{support.heading}</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-600 sm:mt-3 sm:text-base">{support.description}</p>
        </div>
        <ul className="mt-5 flex flex-wrap justify-center gap-2.5 sm:mt-10 sm:gap-5">
          {support.items.map((item, index) => {
            const Icon = SUPPORT_ICONS[index % SUPPORT_ICONS.length];
            return (
              <li key={item.title} className="flex w-[calc(50%-0.3125rem)] flex-col items-center rounded-2xl border border-slate-200 bg-[#f5f7fa] px-2.5 py-4 text-center sm:w-[calc(50%-0.625rem)] sm:rounded-3xl sm:px-6 sm:py-8 lg:w-[calc(33.333%-0.834rem)]">
                <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111827] text-[#FACC15] sm:h-14 sm:w-14 sm:rounded-2xl"><Icon className="h-5 w-5 sm:h-7 sm:w-7" /></span>
                <h3 className="mt-2 font-display text-[13px] font-extrabold leading-snug sm:mt-4 sm:text-lg">{item.title}</h3>
                <span aria-hidden="true" className="mt-2 h-1 w-8 rounded-full bg-[#FACC15] sm:mt-3 sm:w-10" />
                <p className="mt-2 text-xs leading-snug text-slate-600 sm:mt-3 sm:text-sm sm:leading-relaxed">{item.detail}</p>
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
    <section className="bg-[#111827] px-4 py-12 text-center text-white sm:px-6 sm:py-20">
      <figure className="mx-auto max-w-3xl">
        <span aria-hidden="true" className="mx-auto block h-1 w-12 rounded-full bg-[#FACC15]" />
        <blockquote className="mt-5 font-display text-lg font-extrabold leading-snug sm:text-3xl">
          <span aria-hidden="true">“</span><span>{principle.quote}</span><span aria-hidden="true">”</span>
        </blockquote>
        {principle.author && <p className="mt-3 text-sm font-semibold text-slate-300"><span aria-hidden="true">— </span><span>{principle.author}</span></p>}
        {principle.followUp && <p className="mx-auto mt-4 max-w-xl text-[13px] leading-relaxed text-slate-200 sm:text-base">{principle.followUp}</p>}
        <figcaption className="mt-6 text-xs font-extrabold uppercase tracking-[0.16em] text-[#FACC15]">
          <p data-no-translate>— Career Bridge.Studio</p>
          <p className="mt-1">Bookkeeping Principle</p>
        </figcaption>
      </figure>
    </section>
  );
}

/** Section 08: the meeting calendar lives on the Contact page, so this box leads there. */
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
