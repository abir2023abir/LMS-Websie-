import Link from 'next/link';
import { CalendarDays, Clock3 } from 'lucide-react';
import FloatingNavbar from '@/components/english/FloatingNavbar';
import EnglishFooter from '@/components/english/EnglishFooter';
import PageHero from '@/components/hero/PageHero';
import LatestFromLms from '@/components/landing/LatestFromLms';
import AccountingStandards from '@/components/bookkeeping/AccountingStandards';
import GettingStarted from '@/components/bookkeeping/GettingStarted';
import WhoWeHelp from '@/components/bookkeeping/WhoWeHelp';
import PricingSelector from '@/components/bookkeeping/PricingSelector';
import ClientExperiences from '@/components/bookkeeping/ClientExperiences';
import BusinessInsights from '@/components/bookkeeping/BusinessInsights';
import { BOOKKEEPING_NAV } from '@/lib/bookkeeping/shared';
import type { HeroContent } from '@/lib/hero-types';
import type { BookkeepingContent } from '@/lib/bookkeeping-types';

/** Bookkeeping page, in the order of the client's layout (sections 01–08). */
export default function BookkeepingPageClient({ content, hero }: { content: BookkeepingContent; hero: HeroContent }) {
  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827]">
      <FloatingNavbar items={BOOKKEEPING_NAV} />
      <PageHero hero={hero} />
      <main>
        <AccountingStandards standards={content.standards} />
        <GettingStarted />
        <WhoWeHelp />
        <PricingSelector content={content} />
        <ClientExperiences />
        <LatestFromLms />
        <BusinessInsights />
      </main>
      {/* Section 08: the meeting calendar lives on the Contact page, so this box leads there. */}
      <section id="consultation" className="scroll-mt-28 bg-white px-4 py-10 sm:px-6 sm:py-16">
        <div className="mx-auto flex max-w-3xl flex-col items-center rounded-3xl bg-[#111827] p-6 text-center text-white sm:p-10">
          <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FACC15] text-[#111827]"><CalendarDays className="h-6 w-6" /></span>
          <p className="mt-4 text-xs font-extrabold tracking-[0.16em] text-[#FACC15]">TALK WITH OUR TEAM</p>
          <h2 className="mt-2 max-w-xl font-display text-xl font-extrabold leading-snug sm:text-3xl">We’re here to help you take the next step</h2>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-slate-300 sm:mt-3 sm:text-base">Choose a time to discuss your bookkeeping service or business requirements. We’ll review your request and confirm it with you.</p>
          <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-slate-200 sm:text-sm"><Clock3 aria-hidden="true" className="h-4 w-4 text-[#FACC15]" /><span>Bookkeeping Consultation</span><span aria-hidden="true">·</span><span>15 min</span></p>
          <Link href="/contact?service=Bookkeeping#contact" className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#FACC15] px-7 text-sm font-extrabold text-[#111827] transition hover:bg-[#EAB308] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto">Book a Consultation</Link>
        </div>
      </section>
      <EnglishFooter />
    </div>
  );
}
