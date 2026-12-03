import FloatingNavbar from '@/components/english/FloatingNavbar';
import EnglishFooter from '@/components/english/EnglishFooter';
import BookkeepingAssessment from '@/components/bookkeeping/industry/BookkeepingAssessment';
import IndustryHero from '@/components/bookkeeping/industry/IndustryHero';
import IndustryPricing from '@/components/bookkeeping/industry/IndustryPricing';
import { IndustryConsultation, IndustryIntro, IndustryPrinciple, IndustrySupport } from '@/components/bookkeeping/industry/IndustrySections';
import StandardsChips from '@/components/bookkeeping/industry/StandardsChips';
import BookkeepingBookingForm from '@/components/bookkeeping/BookkeepingBookingForm';
import type { BookkeepingContent, BookkeepingService } from '@/lib/bookkeeping-types';
import { assessmentFor } from '@/lib/bookkeeping/assessments';
import { BOOKKEEPING_NAV, STANDARDS_NOTE, UNIVERSAL_STANDARDS_NOTE, contactHref } from '@/lib/bookkeeping/shared';
import type { IndustryContent } from '@/lib/bookkeeping/types';

/** One industry's bookkeeping page, in the order of the client's layout (sections 01–08). */
export default function IndustryPage({ industry, content, service, sector }: { industry: IndustryContent; content: BookkeepingContent; service?: BookkeepingService; sector?: string }) {
  const consultHref = contactHref({ industry: industry.slug, sector, service: service?.slug });
  const { spec, preset } = assessmentFor(industry, content);
  const planNames = [...(['Light', 'Standard', 'Premium'] as const).map((option) => content.plans.find((plan) => plan.option === option)?.name || ''), 'Custom'];
  const consultation = industry.slug === 'other-industries'
    ? content.consultationDefaults
    : industry.consultation;
  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827]">
      <FloatingNavbar items={BOOKKEEPING_NAV} />
      <IndustryHero industry={industry} consultHref={consultHref} selectHref={service ? `/services/${service.slug}#select-industry` : '/bookkeeping#industries'} />
      <main>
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
