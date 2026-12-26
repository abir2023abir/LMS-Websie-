import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronsRight } from 'lucide-react';
import PageHero from '@/components/hero/PageHero';
import { getHero } from '@/lib/heroes';
import { FIXED_HOME_BUTTONS } from '@/lib/hero-types';

/** One box size for all three fixed buttons. */
function FixedButton({ href, label, icon, dark = true }: { href: string; label: string; icon: ReactNode; dark?: boolean }) {
  return (
    <Link
      href={href}
      data-fixed-button
      className={`inline-flex h-11 w-[9.75rem] items-center justify-between rounded-full border-2 border-[#111827] pl-3.5 pr-1.5 text-[13px] font-bold shadow-lg shadow-black/15 transition ${dark ? 'bg-[#111827] text-white hover:bg-black' : 'bg-white text-[#111827] hover:bg-slate-100'}`}
    >
      <span className="whitespace-nowrap">{label}</span>
      <span aria-hidden="true" className="flex h-[1.625rem] w-[1.625rem] shrink-0 items-center justify-center rounded-full bg-[#FACC15] text-[#111827]">{icon}</span>
    </Link>
  );
}

/** Home page hero. The three buttons keep their names, size and places whatever text the admin writes. */
export default async function Hero() {
  const hero = await getHero('home');
  return (
    <PageHero
      hero={hero}
      steady
      top={<FixedButton href={hero.badgeLink || '/courses'} label={FIXED_HOME_BUTTONS.start} icon={<ChevronsRight className="h-4 w-4" />} />}
      actions={
        <div className="mt-5 flex flex-wrap gap-2">
          <FixedButton href={hero.cta1Link || '#courses'} label={FIXED_HOME_BUTTONS.courses} icon={<ArrowRight className="h-4 w-4" />} />
          <FixedButton href="/bookkeeping" label={FIXED_HOME_BUTTONS.bookkeeping} icon={<ArrowRight className="h-4 w-4" />} dark={false} />
        </div>
      }
    />
  );
}
