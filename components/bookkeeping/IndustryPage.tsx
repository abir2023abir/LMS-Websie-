import FloatingNavbar from '@/components/english/FloatingNavbar';
import EnglishFooter from '@/components/english/EnglishFooter';
import BookkeepingAssessment from '@/components/bookkeeping/industry/BookkeepingAssessment';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import PageHero from '@/components/hero/PageHero';
import IndustryPricing from '@/components/bookkeeping/industry/IndustryPricing';
import { IndustryConsultation, IndustryIntro, IndustryPrinciple, IndustrySupport } from '@/components/bookkeeping/industry/IndustrySections';
import StandardsChips from '@/components/bookkeeping/industry/StandardsChips';
import BookkeepingBookingForm from '@/components/bookkeeping/BookkeepingBookingForm';
import type { BookkeepingContent, BookkeepingService } from '@/lib/bookkeeping-types';
import { assessmentFor } from '@/lib/bookkeeping/assessments';
import { BOOKKEEPING_NAV, STANDARDS_NOTE, UNIVERSAL_STANDARDS_NOTE, contactHref } from '@/lib/bookkeeping/shared';
import type { HeroContent } from '@/lib/hero-types';
import type { IndustryContent } from '@/lib/bookkeeping/types';

/** One industry's bookkeeping page, in the order of the client's layout (sections 01–08). */
export default function IndustryPage({ industry, hero, content, service, sector }: { industry: IndustryContent; hero: HeroContent; content: BookkeepingContent; service?: BookkeepingService; sector?: string }) {
  const consultHref = contactHref({ industry: industry.slug, sector, service: service?.slug });
  const { spec, preset } = assessmentFor(industry, content);
  const selectHref = service ? `/services/${service.slug}#select-industry` : '/bookkeeping#industries';
  const planNames = [...(['Light', 'Standard', 'Premium'] as const).map((option) => content.plans.find((plan) => plan.option === option)?.name || ''), 'Custom'];
  const consultation = industry.slug === 'other-industries'
    ? content.consultationDefaults
    : industry.consultation;
  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827]">
      <FloatingNavbar items={BOOKKEEPING_NAV} />
      <PageHero
        hero={hero}
        primaryHref={consultHref}
        breadcrumb={
          <nav aria-label="Breadcrumb" className="mb-3">
            <ol className="flex flex-wrap items-center gap-1 text-[11px] font-bold opacity-80 sm:text-xs">
              <li><Link href="/" className="inline-flex min-h-8 items-center hover:underline">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              <li><Link href="/bookkeeping" className="inline-flex min-h-8 items-center hover:underline">Bookkeeping Services</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              <li><Link href={selectHref} className="inline-flex min-h-8 items-center hover:underline">Select Industry</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              <li aria-current="page">{industry.name}</li>
            </ol>
          </nav>
        }
      />
      <main>
        {industry.hero.dashboard && (
          <section className="border-b border-slate-200 bg-white px-4 py-6 sm:px-6 sm:py-8">
            <div className="mx-auto max-w-6xl">
              <h2 className="font-display text-base font-extrabold sm:text-lg">{industry.hero.dashboard.title}</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                {industry.hero.dashboard.items.map((item) => <li key={item} className="rounded-xl border border-slate-200 bg-[#f5f7fa] px-3 py-2.5 text-xs font-bold text-slate-700 sm:text-sm">{item}</li>)}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">{industry.hero.dashboard.note}</p>
            </div>
          </section>
        )}
        <StandardsChips note={industry.slug === 'other-industries' ? UNIVERSAL_STANDARDS_NOTE : STANDARDS_NOTE} />
        <IndustryIntro industry={industry} />
        <IndustrySupport industry={industry} />
        <IndustryPricing industry={industry} content={content} service={service} sector={sector} />
        <BookkeepingAssessment key={industry.slug} spec={spec} preset={preset} industry={industry.slug} sector={sector} service={service?.slug} planNames={planNames} />
        <IndustryPrinciple industry={industry} />
        <BookkeepingBookingForm
          industry={{ slug: industry.slug, name: sector || industry.name, ...consultation }}
          industries={[...(sector ? [sector] : []), industry.name]}
          planNames={[...content.plans.map((plan) => plan.name), content.hourly.name, 'Custom']}
          initialPlan={service?.name || ''}
          serviceName={service?.name || ''}
        />
      </main>
      <EnglishFooter />
    </div>
  );
}
