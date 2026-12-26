import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import FloatingNavbar from '@/components/english/FloatingNavbar';
import EnglishFooter from '@/components/english/EnglishFooter';
import ContactDetails from '@/components/contact/ContactDetails';
import ConsultationBookingForm from '@/components/messages/ConsultationBookingForm';
import Testimonials from '@/components/landing/Testimonials';
import { getContactBookingContent } from '@/lib/contact-booking-content';
import BookkeepingBookingForm from '@/components/bookkeeping/BookkeepingBookingForm';
import { getBookkeepingContent } from '@/lib/bookkeeping-content';
import { activeServices } from '@/lib/bookkeeping-types';
import { getIndustry, industries } from '@/lib/bookkeeping/industries';
import { chosenSector } from '@/lib/bookkeeping/shared';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact Us — Career Bridge.Studio',
  description: 'Get in touch with Career Bridge.Studio or book a consultation with our team.',
};

export default async function ContactPage(props: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  // Which form to open and what to fill in travels in the address, for example ?industry=law-firms.
  const searchParams = await props.searchParams;
  const initialService = typeof searchParams?.service === 'string' ? searchParams.service : '';
  const initialBilling = typeof searchParams?.billing === 'string' ? searchParams.billing : '';
  // Coming from an industry's bookkeeping page: the 30-minute bookkeeping consultation.
  const industry = typeof searchParams?.industry === 'string' ? getIndustry(searchParams.industry) : undefined;
  const bookkeeping = industry ? await getBookkeepingContent() : null;
  const sector = industry && bookkeeping ? chosenSector(searchParams?.sector, industry.slug, bookkeeping.extraIndustries) : undefined;
  return (
    <div className="min-h-screen bg-white text-[#111827] selection:bg-[#FACC15] selection:text-[#111827]">
      <FloatingNavbar />

      <section className="bg-gradient-to-b from-[#FACC15] to-[#EAB308] pt-28 lg:pt-32 pb-4 sm:pb-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="sr-only">Contact us</h1>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1 text-[11px] font-bold text-[#111827]/70 sm:text-xs">
              <li><Link href="/" className="inline-flex min-h-8 items-center hover:text-[#111827]">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              <li aria-current="page" className="text-[#111827]">Contact us</li>
            </ol>
          </nav>
        </div>
      </section>

      {industry && bookkeeping ? (
        <BookkeepingBookingForm
          key={`${industry.slug}-${sector || ''}`}
          industry={{ slug: industry.slug, name: sector || industry.name, ...(industry.slug === 'other-industries' ? bookkeeping.consultationDefaults : industry.consultation) }}
          industries={[...(sector ? [sector] : []), ...industries.map((item) => item.name)]}
          planNames={[...bookkeeping.plans.map((plan) => plan.name), bookkeeping.hourly.name, 'Custom']}
          initialPlan={typeof searchParams?.plan === 'string' ? searchParams.plan.slice(0, 120) : ''}
          showAssessment={searchParams?.assessment === '1'}
          serviceName={activeServices(bookkeeping).find((item) => item.slug === initialService)?.name}
        />
      ) : (
        <ConsultationBookingForm initialService={initialService} initialBilling={initialBilling} content={getContactBookingContent()} />
      )}


      <ContactDetails />

      {/* Shows once a review is published for the contact page (Landing Page CMS, Reviews). */}
      <Testimonials page="contact" />

      <EnglishFooter />
    </div>
  );
}
