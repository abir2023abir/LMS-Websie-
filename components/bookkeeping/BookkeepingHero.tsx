import Image from 'next/image';
import Link from 'next/link';
import { BOOKKEEPING_HERO_PICTURE } from '@/lib/bookkeeping/pictures';
import { ArrowRight, Check, FileBarChart2 } from 'lucide-react';

const points = [
  'Bookkeeping support for your business',
  'Organized records and monthly reports',
  'Clear income and expense tracking',
  'Convenient online communication',
];

// What a monthly report covers (see the bookkeeping plans): shown on the picture, no figures.
const reportParts = ['Income', 'Expenses', 'Profit & loss'];

/** Section 01 of the bookkeeping page: headline, ticked points and the two buttons beside the picture. */
export default function BookkeepingHero() {
  return (
    <section className="overflow-hidden bg-gradient-to-b from-[#FACC15] via-[#FACC15] to-[#EAB308] px-4 pb-10 pt-28 sm:px-6 sm:pb-16 sm:pt-32 lg:pb-20 lg:pt-36">
      <div className="mx-auto grid max-w-6xl items-center gap-8 md:grid-cols-[1.15fr_0.85fr] md:gap-10 lg:gap-14">
        <div>
          <p className="text-[11px] font-extrabold tracking-[0.16em] text-[#111827]/70 sm:text-xs">BOOKKEEPING SERVICES FOR YOUR BUSINESS</p>
          <h1 className="mt-3 font-display text-[clamp(1.55rem,7.6vw,2rem)] font-extrabold leading-[1.08] tracking-tight text-[#111827] sm:text-5xl md:text-[2.15rem] lg:text-5xl xl:text-[3.5rem]">
            <span className="block">Your Books, Organized.</span>
            <span className="block">Your Business, Clearer.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm font-medium leading-relaxed text-[#111827]/80 sm:text-base lg:text-lg">Reliable bookkeeping and clear financial reports to help you understand your business finances.</p>
          <ul className="mt-5 grid gap-2.5 sm:mt-6 lg:grid-cols-2 lg:gap-x-6 lg:gap-y-3">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm font-semibold text-[#111827]">
                <span aria-hidden="true" className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#111827] text-[#FACC15]">
                  <Check className="h-3 w-3" strokeWidth={3.5} />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
            <Link
              href="/contact?service=Bookkeeping#contact"
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#111827] px-7 text-sm font-extrabold text-white shadow-lg shadow-black/15 transition hover:bg-black focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#111827]/30"
            >
              <span>Book a Consultation</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="#pricing"
              className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#111827] px-7 text-sm font-extrabold text-[#111827] transition hover:bg-[#111827] hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#111827]/30"
            >
              View Pricing
            </Link>
          </div>
          <p className="mt-3 text-xs font-semibold text-[#111827]/70">A 15-minute consultation. We confirm the time with you.</p>
        </div>

        <div className="relative mx-auto w-full max-w-md md:max-w-none">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] border-4 border-white bg-[#111827] shadow-2xl shadow-black/20 md:aspect-[4/5]">
            <Image
              src={BOOKKEEPING_HERO_PICTURE}
              alt="A business owner reviewing financial records with a bookkeeper"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 40vw"
            />
          </div>
          <div className="absolute -bottom-5 left-4 right-4 hidden rounded-2xl bg-white p-4 shadow-xl shadow-black/15 sm:block md:-left-6 md:right-auto md:w-72">
            <p className="flex items-center gap-2 font-display text-sm font-extrabold text-[#111827]">
              <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FACC15]"><FileBarChart2 className="h-4 w-4" /></span>
              <span>Monthly report</span>
            </p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {reportParts.map((part) => (
                <li key={part} className="rounded-full border border-slate-200 bg-[#f5f7fa] px-2.5 py-1 text-[11px] font-bold text-slate-700">{part}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
