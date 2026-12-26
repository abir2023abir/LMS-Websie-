import Link from 'next/link';
import { ArrowRight, BarChart3, BookOpenCheck, Calculator, ReceiptText, Users, WalletCards, type LucideIcon } from 'lucide-react';
import { getServiceSection } from '@/lib/service-section-store';
import type { ServiceTileIcon } from '@/lib/service-section';

const icons: Record<ServiceTileIcon, LucideIcon> = { book: BookOpenCheck, receipt: ReceiptText, calculator: Calculator, wallet: WalletCards, chart: BarChart3, people: Users };

/** Services part of the home page. Edited in Admin → Landing Page CMS → Services. */
export default async function ServiceSection() {
  const section = await getServiceSection();
  return (
    <section id="services" className="bg-[#FEFCE8] py-10 text-[#111827] sm:py-24">
      <div className="mx-auto max-w-6xl space-y-5 px-4 sm:space-y-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="relative aspect-[2/1] overflow-hidden sm:aspect-[4/3] rounded-3xl border border-slate-200 bg-slate-100 shadow-[0_16px_36px_-24px_rgba(17,24,39,0.35)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={section.imageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          </div>

          <div className="space-y-3 sm:space-y-5">
            <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              {section.title}
            </h2>
            <p className="text-[13px] leading-relaxed text-slate-600 sm:text-base">
              {section.description}
            </p>
            {section.buttonText && <div className="flex pt-1">
              <Link
                href={section.buttonLink}
                className="group inline-flex min-h-12 items-center gap-4 rounded-full bg-[#FACC15] py-1.5 pl-7 pr-1.5 text-base font-extrabold text-[#111827] shadow-lg shadow-[#FACC15]/30 transition-colors hover:bg-[#EAB308] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#111827]/30"
              >
                <span>{section.buttonText}</span>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#111827]" aria-hidden="true">
                  <ArrowRight className="h-5 w-5 text-[#FACC15] transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </div>}
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
          {section.tiles.map(({ name, icon, link }, index) => { const Icon = icons[icon] || BookOpenCheck; return (
            <li key={index}>
              <Link
                href={link}
                className="flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-2 py-2.5 font-display text-sm max-[319px]:flex-col max-[319px]:gap-1 sm:min-h-16 sm:gap-3 sm:px-4 sm:py-4 sm:text-base font-extrabold text-[#111827] shadow-[0_16px_36px_-24px_rgba(17,24,39,0.35)] transition hover:-translate-y-1 hover:border-[#FACC15]"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-[#FACC15]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                {name}
              </Link>
            </li>
          ); })}
        </ul>

        <p className="mx-auto max-w-3xl text-center text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
          {section.closing}
        </p>
      </div>
    </section>
  );
}
