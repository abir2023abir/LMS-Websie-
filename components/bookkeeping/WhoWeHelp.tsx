import Link from 'next/link';
import { Briefcase, Home, Palette, Shirt, ShoppingCart, Sparkles, Stethoscope, UtensilsCrossed, Wrench, type LucideIcon } from 'lucide-react';

// Client layout, section 04: nine industries in a 3 × 3 grid, in this order.
// Consultants and freelancers are served by the universal "Other Industries" page.
const CARDS: { slug: string; label: string; icon: LucideIcon }[] = [
  { slug: 'creative-agencies', label: 'Agencies & Creative', icon: Palette },
  { slug: 'other-industries', label: 'Consultants & Freelancers', icon: Briefcase },
  { slug: 'real-estate', label: 'Real Estate Services', icon: Home },
  { slug: 'ecommerce', label: 'E-Commerce Online', icon: ShoppingCart },
  { slug: 'restaurants', label: 'Restaurants & Cafés', icon: UtensilsCrossed },
  { slug: 'plumbers', label: 'Plumbers & Trade Contractors', icon: Wrench },
  { slug: 'spas', label: 'Spas & Wellness', icon: Sparkles },
  { slug: 'dry-cleaners', label: 'Dry Cleaners & Laundry', icon: Shirt },
  { slug: 'healthcare', label: 'Healthcare', icon: Stethoscope },
];

/** Industry pages without a card of their own. */
const MORE = [
  { slug: 'law-firms', label: 'Law Firms' },
  { slug: 'salons', label: 'Salons & Beauty' },
  { slug: 'coffee-shops', label: 'Coffee Shops' },
  { slug: 'other-industries', label: 'Other Industries' },
];

export default function WhoWeHelp() {
  return (
    <section id="industries" className="scroll-mt-28 bg-[#111827] px-4 py-10 text-white sm:px-6 sm:py-20">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-extrabold tracking-[0.18em] text-[#FACC15]">WHO WE HELP</p>
        <h2 className="mx-auto mt-3 max-w-2xl text-center font-display text-2xl font-extrabold leading-tight sm:text-4xl">Bookkeeping for Businesses Like Yours</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-[13px] leading-relaxed text-slate-300 sm:mt-3 sm:text-sm">Practical bookkeeping support for different business needs and industries.</p>
        {/* Phones: all nine industries fit one screen, three across. */}
        <ul className="mt-5 grid grid-cols-3 gap-2 sm:mt-10 sm:gap-4">
          {CARDS.map(({ slug, label, icon: Icon }) => (
            <li key={label}>
              {/* Each card opens the industry's own bookkeeping page. */}
              <Link
                href={`/bookkeeping/${slug}`}
                className="group flex h-full min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white px-1 py-3 sm:min-h-36 sm:gap-4 sm:rounded-3xl sm:px-5 sm:py-7 text-center text-[#111827] shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#FACC15] hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15]"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl sm:h-14 sm:w-14 sm:rounded-2xl bg-[#FEF9C3] text-[#A16207] transition group-hover:bg-[#FACC15] group-hover:text-[#111827]">
                  <Icon className="h-5 w-5 sm:h-7 sm:w-7" aria-hidden="true" />
                </span>
                <span className="font-display text-[11px] font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-lg sm:leading-snug">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-center font-display text-sm font-bold sm:mt-8 sm:text-base text-[#FACC15]">and 70+ more industries</p>
        <ul className="mt-3 flex flex-wrap justify-center gap-2">
          {MORE.map((item) => (
            <li key={item.slug}>
              <Link href={`/bookkeeping/${item.slug}`} className="inline-flex min-h-10 items-center rounded-full border border-white/20 px-3.5 text-xs font-bold text-slate-100 transition hover:border-[#FACC15] hover:text-[#FACC15] sm:text-sm">{item.label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
