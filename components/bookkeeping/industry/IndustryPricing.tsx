import Link from 'next/link';
import { Check } from 'lucide-react';
import PhoneCollapse from '@/components/bookkeeping/industry/PhoneCollapse';
import { defaultBookkeepingContent, type BookkeepingContent, type BookkeepingPlan, type BookkeepingService } from '@/lib/bookkeeping-types';
import { contactHref } from '@/lib/bookkeeping/shared';
import type { IndustryContent } from '@/lib/bookkeeping/types';

const OTHER_OPTIONS = ['Fixed Monthly Pricing', 'Fixed Yearly Pricing', 'Custom Quotation'];

/** Section 05: plans for this industry, narrowed to the service chosen on the home page. */
export default function IndustryPricing({ industry, content, service, sector }: { industry: IndustryContent; content: BookkeepingContent; service?: BookkeepingService; sector?: string }) {
  const offered = service?.plans.length ? service.plans : null;
  const plans = content.plans.filter((plan) => !offered || offered.includes(plan.option));
  const showHourly = !offered || offered.includes('Hourly Rate Pricing');
  const others = offered ? OTHER_OPTIONS.filter((option) => offered.includes(option)) : [];
  const start = (plan?: string) => contactHref({ industry: industry.slug, sector, service: service?.slug, plan });
  const describe = (plan: BookkeepingPlan) => {
    const standard = defaultBookkeepingContent.plans.find((item) => item.option === plan.option)?.description;
    return (plan.description === standard && industry.pricing.planDescriptions?.[plan.option]) || plan.description;
  };

  return (
    <section id="pricing" className="scroll-mt-28 bg-[#f5f7fa] px-4 py-10 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-extrabold tracking-[0.16em] text-[#A16207]">OUR SERVICES</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-4xl">{industry.pricing.title}</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-600 sm:mt-3 sm:text-base">{industry.pricing.description}</p>
        </div>
        <dl className="mx-auto mt-4 flex max-w-3xl flex-col items-center gap-2 text-xs font-bold sm:mt-6 sm:flex-row sm:justify-center sm:text-sm">
          <div className="flex flex-wrap justify-center gap-x-1.5 rounded-full border border-slate-300 bg-white px-4 py-2">
            <dt className="text-slate-500">Selected industry</dt>
            <dd>{sector || industry.name}</dd>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-1.5 rounded-full border border-slate-300 bg-white px-4 py-2">
            <dt className="text-slate-500">Selected service</dt>
            <dd>{service ? service.name : <Link href="/bookkeeping#pricing" className="underline">Choose a service</Link>}</dd>
          </div>
        </dl>

        <div className="mt-6 grid grid-cols-2 gap-x-2.5 gap-y-4 sm:mt-12 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4">
          {plans.map((plan) => (
            <article key={plan.id} className={`relative flex flex-col rounded-2xl bg-white p-2.5 shadow-sm sm:rounded-3xl sm:p-6 ${plan.popular ? 'border-2 border-[#111827]' : 'border border-slate-200'}`}>
              {plan.popular && <p className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#FACC15] px-3 py-1 text-[9px] font-extrabold uppercase tracking-wide sm:text-[11px]">Most popular</p>}
              <h3 className="mt-1 font-display text-[13px] font-extrabold uppercase leading-snug sm:text-lg">{plan.name}</h3>
              <p className="mt-1.5 text-xs leading-snug text-slate-600 sm:mt-2 sm:text-sm">{describe(plan)}</p>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-1 sm:mt-4">
                <span className="font-display text-xl font-extrabold sm:text-3xl">{/draft/i.test(plan.priceNote) ? 'Request pricing' : plan.price}</span>
                {!/draft/i.test(plan.priceNote) && <span className="text-xs font-semibold text-slate-500">{plan.period}</span>}
              </p>
              {plan.priceNote && !/draft/i.test(plan.priceNote) && <p className="mt-1 self-start rounded-full bg-[#FEF9C3] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#A16207]">{plan.priceNote}</p>}
              <Link href={start(plan.name)} className={`mt-3 inline-flex min-h-11 items-center justify-center rounded-full px-3 text-xs font-extrabold transition sm:mt-5 sm:text-sm ${plan.popular ? 'bg-[#111827] text-white hover:bg-black' : 'border-2 border-[#111827] hover:bg-[#111827] hover:text-white'}`}>Get Started</Link>
              <PhoneCollapse>
              <p className="mt-3 border-t border-slate-100 pt-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 sm:mt-5 sm:text-[11px]">Limitations</p>
              <ul className="mt-2 space-y-1.5 sm:space-y-2">
                {plan.limits.map((limit) => (
                  <li key={limit} className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-700 sm:gap-2 sm:text-sm">
                    <Check aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 sm:h-4 sm:w-4" strokeWidth={2.5} />
                    <span>{limit}</span>
                  </li>
                ))}
              </ul>
              </PhoneCollapse>
            </article>
          ))}
          {showHourly && (
            <article className="relative flex flex-col rounded-2xl bg-[#111827] p-2.5 text-white shadow-sm sm:rounded-3xl sm:p-6">
              <h3 className="mt-1 font-display text-[13px] font-extrabold uppercase leading-snug sm:text-lg">{content.hourly.name}</h3>
              <p className="mt-1.5 text-xs leading-snug text-slate-300 sm:mt-2 sm:text-sm">{content.hourly.description}</p>
              <p className="mt-2 font-display text-lg font-extrabold text-[#FACC15] sm:mt-4 sm:text-2xl">{content.hourly.rate}</p>
              <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wide text-slate-300">{content.hourly.rateNote}</p>
              <Link href={start(content.hourly.name)} className="mt-3 inline-flex min-h-11 items-center justify-center rounded-full bg-[#FACC15] px-3 text-xs font-extrabold text-[#111827] transition hover:bg-[#EAB308] sm:mt-5 sm:text-sm">Get Started</Link>
              <PhoneCollapse>
              <p className="mt-3 border-t border-white/10 pt-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400 sm:mt-5 sm:text-[11px]">Flexible Service Features</p>
              <ul className="mt-2 space-y-1.5 sm:space-y-2">
                {content.hourly.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-200 sm:gap-2 sm:text-sm">
                    <Check aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FACC15] sm:h-4 sm:w-4" strokeWidth={2.5} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              </PhoneCollapse>
            </article>
          )}
        </div>
        {others.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-bold sm:mt-8">
            <p className="w-full text-center text-slate-500">Also available for this service</p>
            {others.map((option) => (
              <Link key={option} href={start(option)} className="inline-flex min-h-10 items-center rounded-full border border-slate-300 bg-white px-4 hover:border-[#111827]">{option}</Link>
            ))}
          </div>
        )}
        <p className="mt-4 text-center text-xs text-slate-500 sm:mt-6">Final eligibility and pricing require a service-scope review.</p>
      </div>
    </section>
  );
}
