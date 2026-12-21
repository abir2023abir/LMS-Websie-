import Image from 'next/image';
import Link from 'next/link';
import { industryHeroPicture } from '@/lib/bookkeeping/pictures';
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
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white text-center text-[#111827] shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#FACC15] hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] sm:rounded-3xl"
              >
                <span className="relative block aspect-[4/3] w-full overflow-hidden bg-[#111827]">
                  <Image
                    src={industryHeroPicture(slug)}
                    alt={`${label} business`}
                    fill
                    sizes="(max-width: 640px) 33vw, 300px"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span className="absolute bottom-1.5 left-1.5 flex h-6 w-6 items-center justify-center rounded-lg bg-[#FACC15] text-[#111827] shadow-md sm:bottom-3 sm:left-3 sm:h-9 sm:w-9 sm:rounded-xl">
                    <Icon className="h-3.5 w-3.5 sm:h-5 sm:w-5" aria-hidden="true" />
                  </span>
                </span>
                <span className="flex flex-1 items-center justify-center px-1 py-2 font-display text-[11px] font-extrabold leading-tight [overflow-wrap:anywhere] sm:px-4 sm:py-4 sm:text-lg sm:leading-snug">{label}</span>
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
