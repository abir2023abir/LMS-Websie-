'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import ServiceIconView from '@/components/bookkeeping/ServiceIconView';
import { activeServices, type BookkeepingContent } from '@/lib/bookkeeping-types';

/** Client layout, section 05: service tabs, then one card per service with "Read More". */
export default function PricingSelector({ content }: { content: BookkeepingContent }) {
  const [activeTab, setActiveTab] = useState(content.tabs[0] || '');
  const services = activeServices(content).filter((service) => !content.tabs.length || service.tabs.includes(activeTab));

  return (
    <section id="pricing" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-10 sm:px-6 sm:py-16">
      <h2 className="text-center font-display text-2xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">Simple, transparent pricing</h2>
      <p className="mx-auto mt-2 max-w-2xl text-center text-[13px] text-slate-600 sm:mt-3 sm:text-base">{content.selectorHint}</p>
      <div className="mx-auto mt-4 grid max-w-2xl grid-cols-2 gap-2 sm:mt-6">
        {content.tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            aria-pressed={activeTab === tab}
            className={`min-h-11 rounded-full border px-2 text-xs font-bold transition sm:min-h-12 sm:px-5 sm:text-sm ${activeTab === tab ? 'border-[#111827] bg-[#111827] text-white' : 'border-slate-300 bg-white text-[#111827] hover:border-[#111827]'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {services.length === 0 ? (
        <p className="mx-auto mt-10 max-w-md rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">Services for this option are being prepared. Book a consultation to discuss them.</p>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-10 md:gap-5 lg:grid-cols-4">
          {services.map((service) => {
            const heading = service.cardHeading || service.category;
            return (
              <article key={service.id} className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-[#FACC15] hover:shadow-xl sm:rounded-3xl">
                <div className="flex flex-col items-center border-b border-slate-200 bg-[#f5f7fa] px-2 py-3 text-center sm:px-5 sm:py-7">
                  {service.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={service.thumbnail} alt="" loading="lazy" className="aspect-video w-full rounded-xl object-cover" />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111827] text-[#FACC15] sm:h-14 sm:w-14 sm:rounded-2xl"><ServiceIconView icon={service.icon} image={service.iconImage} className="h-5 w-5 sm:h-7 sm:w-7" /></span>
                  )}
                  {service.name === heading ? (
                    <h3 className="mt-2 font-display text-xs font-extrabold leading-snug text-[#111827] sm:mt-4 sm:text-base">{heading}</h3>
                  ) : (
                    <p className="mt-2 font-display text-xs font-extrabold leading-snug text-[#111827] sm:mt-4 sm:text-base">{heading}</p>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-2.5 sm:p-5">
                  <p className="self-start rounded-full bg-[#FEF9C3] px-3 py-1 text-[11px] font-bold text-[#A16207] max-md:hidden">{service.badge || service.category}</p>
                  {service.name !== heading && <h3 className="font-display text-sm font-extrabold leading-snug text-[#111827] sm:mt-4 sm:text-lg">{service.name}</h3>}
                  <p className="mt-1.5 text-xs leading-snug text-slate-600 max-md:line-clamp-4 sm:mt-2 sm:text-sm sm:leading-relaxed">{service.shortDescription}</p>
                  {service.features.length > 0 && (
                    <ul className="mt-4 space-y-2 max-md:hidden">
                      {service.features.map((feature) => <li key={feature} className="flex items-start gap-2 text-sm text-slate-700"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" strokeWidth={2.5} /><span>{feature}</span></li>)}
                    </ul>
                  )}
                  <Link href={`/services/${service.slug}`} className="mt-auto inline-flex min-h-10 items-center justify-center gap-1.5 pt-2 text-xs font-extrabold text-[#111827] hover:text-[#A16207] md:justify-start md:pt-6 md:text-sm">
                    <span aria-hidden="true" className="tracking-widest text-[#A16207]">•••</span>
                    <span>Read More</span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
