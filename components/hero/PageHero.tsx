import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import type { HeroContent } from '@/lib/hero-types';

/**
 * The top section of a public page. The background and everything on it is one picture
 * (computer and phone versions); only the text and buttons sit on top. All of it is edited in
 * Admin → Landing Page CMS → Hero sections. Text lengths: see lib/hero-types.ts.
 */
export default function PageHero({ hero, primaryHref, breadcrumb, children, top, actions, steady = false, belowMenu = true, headingLevel = 1 }: {
  hero: HeroContent;
  /** Where the first button goes when the admin has not written a link. */
  primaryHref?: string;
  breadcrumb?: ReactNode;
  /** Extra content under the text, such as a search box. */
  children?: ReactNode;
  /** Replaces the small line above the title. */
  top?: ReactNode;
  /** Replaces the two buttons. */
  actions?: ReactNode;
  /** Keeps room for the longest title and description, so what is below them never moves. */
  steady?: boolean;
  /** False when the section is further down the page and needs no room for the floating menu. */
  belowMenu?: boolean;
  headingLevel?: 1 | 2;
}) {
  const light = hero.textTone === 'light';
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  const phonePicture = hero.mobileImageUrl;
  const cta1 = hero.cta1Link || primaryHref;
  const soft = light ? 'text-white/85' : 'text-[#111827]/80';

  return (
    <section
      data-hero
      className={`relative isolate flex flex-col overflow-hidden lg:min-h-[max(33rem,40vw)] lg:justify-center ${light ? 'bg-[#111827] text-white' : 'bg-[#FACC15] text-[#111827]'}`}
    >
      {phonePicture && (
        <picture>
          <source media="(min-width: 1024px)" srcSet={hero.imageUrl} />
          <img src={phonePicture} alt="" fetchPriority="high" className="absolute inset-x-0 bottom-0 -z-10 h-auto w-full lg:top-0 lg:h-full lg:object-cover lg:object-right" />
        </picture>
      )}
      {hero.oldCutout && <OldCutout src={hero.oldCutout} />}

      <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${belowMenu ? 'pt-28 sm:pt-32' : 'pt-8 sm:pt-12'} ${phonePicture ? 'pb-[72vw]' : 'pb-6'} lg:pb-14`}>
        <div className="lg:max-w-[46%]">
          {breadcrumb}
          {top ?? (hero.badgeText && <p className={`text-[11px] font-extrabold tracking-[0.14em] sm:text-xs ${soft}`}>{hero.badgeText}</p>)}
          {/* Room for a title of 50 and a description of 200 characters, at every screen size. */}
          <div className={steady ? 'min-h-[15.75rem] max-[359px]:min-h-[17.25rem] sm:min-h-[13.5rem] lg:min-h-[17.5rem] xl:min-h-[20.5rem]' : undefined}>
            <Heading className="mt-3 text-balance break-words font-display text-[1.75rem] font-extrabold leading-[1.1] tracking-tight sm:text-4xl xl:text-5xl">{hero.headline}</Heading>
            <p className={`mt-3 max-w-xl text-sm font-medium leading-relaxed sm:mt-4 sm:text-base xl:text-lg ${soft}`}>{hero.description}</p>
          </div>
          {hero.points.length > 0 && (
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 sm:mt-5 sm:gap-x-5 sm:gap-y-2.5">
              {hero.points.map((point) => (
                <li key={point} className="flex items-start gap-2 text-xs font-semibold sm:text-sm">
                  <span aria-hidden="true" className={`mt-px flex h-4 w-4 shrink-0 items-center justify-center rounded-full sm:h-5 sm:w-5 ${light ? 'bg-[#FACC15] text-[#111827]' : 'bg-[#111827] text-[#FACC15]'}`}><Check className="h-2.5 w-2.5 sm:h-3 sm:w-3" strokeWidth={3.5} /></span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          )}
          {actions ?? ((hero.cta1Text && cta1) || (hero.cta2Text && hero.cta2Link) ? (
            <div className="mt-6 flex flex-wrap gap-3">
              {hero.cta1Text && cta1 && (
                <Link href={cta1} className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold shadow-lg shadow-black/15 transition ${light ? 'bg-[#FACC15] text-[#111827] hover:bg-[#EAB308]' : 'bg-[#111827] text-white hover:bg-black'}`}>
                  <span>{hero.cta1Text}</span>
                  <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              )}
              {hero.cta2Text && hero.cta2Link && (
                <Link href={hero.cta2Link} className={`inline-flex min-h-12 items-center justify-center rounded-full border-2 px-6 text-sm font-extrabold transition ${light ? 'border-white hover:bg-white hover:text-[#111827]' : 'border-[#111827] hover:bg-[#111827] hover:text-white'}`}>{hero.cta2Text}</Link>
              )}
            </div>
          ) : null)}
          {hero.note && <p className={`mt-3 text-xs font-semibold ${soft}`}>{hero.note}</p>}
          {children}
        </div>
      </div>

      {/* No phone picture was uploaded: phones show the whole computer picture under the text. */}
      {!phonePicture && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={hero.imageUrl} alt="" fetchPriority="high" className="block h-auto w-full lg:absolute lg:inset-0 lg:-z-10 lg:h-full lg:object-cover lg:object-right" />
      )}
    </section>
  );
}

/** A home page photo saved in the old editor: takes the built-in picture's place until the admin saves one merged picture. */
function OldCutout({ src }: { src: string }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[#FACC15] from-55% to-[#EAB308]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="absolute inset-x-0 bottom-[2vw] mx-auto h-[66vw] w-full object-contain object-bottom lg:left-1/2 lg:right-0 lg:h-[80%] lg:w-1/2" />
      <svg viewBox="0 0 1920 170" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[7vw] w-full lg:h-[8.8vw]"><path d="M0 0C260 100 420 115 640 100C900 82 1120 10 1320 10C1560 10 1700 60 1920 40V170H0Z" fill="#111827" /></svg>
    </div>
  );
}
