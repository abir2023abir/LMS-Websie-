import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ServiceIconView from '@/components/bookkeeping/ServiceIconView';
import { getBookkeepingContent } from '@/lib/bookkeeping-content';
import { activeServices } from '@/lib/bookkeeping-types';

// The first four services the admin has switched on in Bookkeeping, so the home page
// never lists a service that is not offered. With none switched on, the list is hidden.
export default async function ServiceSection() {
  const services = activeServices(await getBookkeepingContent()).slice(0, 4);
  return (
    <section id="services" className="bg-[#FEFCE8] py-10 text-[#111827] sm:py-24">
      <div className="mx-auto max-w-6xl space-y-5 px-4 sm:space-y-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="relative aspect-[2/1] overflow-hidden sm:aspect-[4/3] rounded-3xl border border-slate-200 bg-slate-100 shadow-[0_16px_36px_-24px_rgba(17,24,39,0.35)]">
            <Image
              src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=900&h=700&fit=crop"
              alt="Accounts, a calculator and financial paperwork on a desk"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>

          <div className="space-y-3 sm:space-y-5">
            <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Your Business Finance, Managed by Experts.
            </h2>
            <p className="text-[13px] leading-relaxed text-slate-600 sm:text-base">
              Get professional consultancy services — in one place. Simplify your business finances with expert guidance and reliable solutions.
            </p>
            <div className="flex pt-1">
              <Link
                href="/bookkeeping"
                className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-[#FACC15] py-1.5 pl-7 pr-1.5 text-sm font-extrabold text-[#111827] transition-colors hover:bg-[#EAB308] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#111827]/30"
              >
                <span>Explore</span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111827]" aria-hidden="true">
                  <ArrowRight className="h-4 w-4 text-[#FACC15] transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </div>
          </div>
        </div>

        {services.length > 0 && (
          <ul className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
            {services.map((service) => (
              <li key={service.id}>
                <Link
                  href={`/services/${service.slug}`}
                  className="flex h-full min-h-14 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-2.5 py-2.5 font-display text-sm sm:min-h-16 sm:gap-3 sm:px-4 sm:py-4 sm:text-base font-extrabold leading-tight text-[#111827] shadow-[0_16px_36px_-24px_rgba(17,24,39,0.35)] transition hover:-translate-y-1 hover:border-[#FACC15] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-[#FACC15]">
                    <ServiceIconView icon={service.icon} image={service.iconImage} className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 [overflow-wrap:anywhere]">{service.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <p className="mx-auto max-w-3xl text-center text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
          From daily bookkeeping to financial planning, get the professional business support your business needs to grow.
        </p>
      </div>
    </section>
  );
}
