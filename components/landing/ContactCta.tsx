import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

/** The compact "Talk with our team" banner in the brand's navy and gold. The meeting calendar itself lives on the Contact page only. */
export default function ContactCta({ id = 'contact', service = '' }: { id?: string; service?: string }) {
  const href = `/contact${service ? `?service=${encodeURIComponent(service)}` : ''}#contact`;
  return (
    <section id={id} className="scroll-mt-28 bg-white px-4 py-8 sm:px-6 sm:py-10">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-[#D4AF37] bg-[#111827] text-white">
        {/* Background: a soft golden glow in two corners. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,rgba(250,204,21,0.22),transparent_45%),radial-gradient(ellipse_at_100%_100%,rgba(212,175,55,0.28),transparent_50%)]" />
        <div className="relative flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-8 sm:py-6">
          <div className="border-l-[3px] border-[#FACC15] pl-4">
            <h2 className="font-display text-lg font-extrabold uppercase leading-snug sm:text-2xl">TALK WITH OUR TEAM</h2>
            <p className="mt-2 text-[13px] leading-7 text-slate-200 sm:text-sm">
              <span className="mr-2 inline-block rounded-md bg-[#FACC15] px-2 font-extrabold text-[#111827]">20-minute consultation</span>
              <span>with a real bookkeeper.</span>
              <span className="block">No pressure, no commitments.</span>
            </p>
          </div>
          <Link
            href={href}
            className="group inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-3 rounded-full bg-[#FACC15] py-1.5 pl-7 pr-1.5 text-sm font-extrabold text-[#111827] transition-colors hover:bg-[#EAB308] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
          >
            <span>Booking</span>
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111827]">
              <ArrowRight className="h-4 w-4 text-[#FACC15] transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
