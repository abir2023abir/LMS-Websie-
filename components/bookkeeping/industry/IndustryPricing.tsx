import Link from 'next/link';
import { ArrowRight, BarChart3, Check, Clock, Layers, Star, Users, type LucideIcon } from 'lucide-react';
import AccentHeading from '@/components/bookkeeping/industry/AccentHeading';
import PhoneCollapse from '@/components/bookkeeping/industry/PhoneCollapse';
import { defaultBookkeepingContent, type BookkeepingContent, type BookkeepingPlan, type BookkeepingService } from '@/lib/bookkeeping-types';
import { contactHref } from '@/lib/bookkeeping/shared';
import type { IndustryContent } from '@/lib/bookkeeping/types';

const OTHER_OPTIONS = ['Fixed Monthly Pricing', 'Fixed Yearly Pricing', 'Custom Quotation'];

type Theme = {
  icon: LucideIcon;
  /** The whole card: border and background. */
  card: string;
  iconTile: string;
  priceBox: string;
  priceText: string;
  button: string;
  pill: string;
  check: string;
};

// Light, Standard, Premium and Hourly each have their own colour, as in the client's layout.
const THEMES: Record<'Light' | 'Standard' | 'Premium' | 'Hourly', Theme> = {
  Light: {
    icon: Layers,
    card: 'border border-[#C7DBF5] bg-gradient-to-b from-white to-[#F1F7FF]',
    iconTile: 'bg-[#E1EDFC] text-[#2A6BD1]',
    priceBox: 'bg-[#E3EDFB]',
    priceText: 'text-[#0F2A57]',
    button: 'border-2 border-[#1F4FB5] bg-white text-[#1F4FB5] hover:bg-[#EAF2FE]',
    pill: 'bg-[#E3EDFB] text-[#1F4FB5]',
    check: 'text-[#2A6BD1]',
  },
  Standard: {
    icon: BarChart3,
    card: 'bg-gradient-to-b from-white to-[#EAF2FE]',
    iconTile: 'bg-[#DCE9FB] text-[#1F58C0]',
    priceBox: 'bg-[#D9E7FB]',
    priceText: 'text-[#0F2A57]',
    button: 'border-2 border-[#1B47A8] bg-[#1B47A8] text-white hover:bg-[#143A8E]',
    pill: 'bg-[#DCE9FB] text-[#1B47A8]',
    check: 'text-[#1B3A7A]',
  },
  Premium: {
    icon: Users,
    card: 'border border-[#D8CCF1] bg-gradient-to-b from-white to-[#F6F1FE]',
    iconTile: 'bg-[#ECE5FA] text-[#6B46C1]',
    priceBox: 'bg-[#EBE4FA]',
    priceText: 'text-[#2D1B69]',
    button: 'border-2 border-[#7C4DDB] bg-[#7C4DDB] text-white hover:bg-[#6A3DC6]',
    pill: 'bg-[#ECE5FA] text-[#5B35B0]',
    check: 'text-[#6B46C1]',
  },
  Hourly: {
    icon: Clock,
    card: 'border border-[#BFE3CC] bg-gradient-to-b from-white to-[#F1FAF4]',
    iconTile: 'bg-[#DDF3E4] text-[#1E8E4A]',
    priceBox: 'bg-[#DDF2E3]',
    priceText: 'text-[#145A32]',
    button: 'border-2 border-[#1F8A3F] bg-[#1F8A3F] text-white hover:bg-[#177232]',
    pill: 'bg-[#DDF2E3] text-[#1C6B3A]',
    check: 'text-[#1E8E4A]',
  },
};

/** The title and text beside the icon tile, and the price box under it. */
function CardTop({ theme, name, description, big, small, note }: { theme: Theme; name: string; description: string; big: string; small?: string; note?: string }) {
  const Icon = theme.icon;
  return (
    <>
      <div className="flex items-center gap-2 max-[359px]:flex-col max-[359px]:items-start sm:gap-3">
        <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-12 sm:w-12 sm:rounded-xl ${theme.iconTile}`}><Icon className="h-5 w-5 sm:h-6 sm:w-6" /></span>
        <h3 className="font-display text-[12px] font-extrabold uppercase leading-tight text-[#0F2A57] sm:text-lg">{name}</h3>
      </div>
      <p className="mt-2 text-xs leading-snug text-slate-700 sm:mt-3 sm:text-sm">{description}</p>
      <div className={`mt-3 rounded-lg px-2 py-2.5 text-center sm:mt-4 sm:rounded-xl sm:py-4 ${theme.priceBox}`}>
        <p className={`font-display font-extrabold uppercase ${theme.priceText}`}>
          <span className="text-xl sm:text-3xl">{big}</span>
          {small && <span className="ml-1 text-[11px] sm:text-base">{small}</span>}
        </p>
        {note && <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 sm:text-xs">{note}</p>}
      </div>
    </>
  );
}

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
  // "Choose the Right Bookkeeping Plan for Your Law Firm." shows "Law Firm." in blue.
  const title = industry.pricing.title;
  const cut = title.lastIndexOf('Your ');
  const highlight = cut >= 0 ? title.slice(cut + 5) : undefined;
  const hasPopular = plans.some((plan) => plan.popular);
  // The popular card stands taller than its neighbours on wide screens.
  const lowered = hasPopular ? 'lg:mt-6' : '';
  const hourly = THEMES.Hourly;

  return (
    <section id="pricing" className="scroll-mt-28 bg-gradient-to-b from-[#F3F8FF] via-white to-[#F3F8FF] px-4 py-10 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="flex items-center justify-center gap-3 text-xs font-extrabold tracking-[0.16em] text-[#0F2A57]">
            <span aria-hidden="true" className="h-px w-8 bg-[#0F2A57] sm:w-14" />
            <span>OUR SERVICES</span>
            <span aria-hidden="true" className="h-px w-8 bg-[#0F2A57] sm:w-14" />
          </p>
          <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight text-[#0F2A57] sm:text-4xl">
            <AccentHeading text={title} highlight={highlight} accent="text-[#1F58C0]" />
          </h2>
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

        <div className="mt-6 grid grid-cols-2 gap-x-2.5 gap-y-4 sm:mt-12 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4 lg:items-stretch lg:gap-x-4">
          {plans.map((plan) => {
            const theme = THEMES[plan.popular ? 'Standard' : plan.option === 'Premium' ? 'Premium' : 'Light'];
            const body = (
              <>
                <CardTop theme={theme} name={plan.name} description={describe(plan)} big={plan.price} small={plan.period.replace(/^\//, '/ ')} note={plan.priceNote} />
                <Link href={start(plan.name)} className={`mt-3 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-extrabold transition sm:mt-4 sm:text-sm ${theme.button}`}>
                  <span>Get Started</span><ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <PhoneCollapse>
                  <div className="mt-3 border-t border-slate-200 pt-3 sm:mt-4 sm:pt-4">
                    <p className={`inline-block rounded-md px-3 py-1 text-[11px] font-extrabold sm:text-sm ${theme.pill}`}>Limitations</p>
                    <ul className="mt-2.5 space-y-1.5 sm:mt-3 sm:space-y-2.5">
                      {plan.limits.map((limit) => (
                        <li key={limit} className="flex items-start gap-1.5 text-[11px] leading-snug text-[#0F2A57] sm:gap-2.5 sm:text-sm">
                          <Check aria-hidden="true" className={`mt-0.5 h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 ${theme.check}`} strokeWidth={3} />
                          <span>{limit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </PhoneCollapse>
              </>
            );
            return plan.popular ? (
              <article key={plan.id} className="relative flex flex-col overflow-hidden rounded-2xl border-2 border-[#1B47A8] bg-[#1B47A8] shadow-lg">
                <p className="flex items-center justify-center gap-1.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-white sm:text-xs">
                  <Star aria-hidden="true" className="h-3 w-3 fill-white sm:h-3.5 sm:w-3.5" /><span>Most popular</span>
                </p>
                <div className={`flex flex-1 flex-col rounded-t-xl p-2.5 sm:p-5 ${theme.card}`}>{body}</div>
              </article>
            ) : (
              <article key={plan.id} className={`flex flex-col rounded-2xl p-2.5 shadow-sm sm:p-5 ${theme.card} ${lowered}`}>{body}</article>
            );
          })}
          {showHourly && (
            <article className={`flex flex-col rounded-2xl p-2.5 shadow-sm sm:p-5 ${hourly.card} ${lowered}`}>
              <CardTop theme={hourly} name={content.hourly.name} description={content.hourly.description} big={content.hourly.rate} note={content.hourly.rateNote} />
              <Link href={start(content.hourly.name)} className={`mt-3 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-extrabold transition sm:mt-4 sm:text-sm ${hourly.button}`}>
                <span>Get Started</span><ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <PhoneCollapse>
                <div className="mt-3 border-t border-slate-200 pt-3 sm:mt-4 sm:pt-4">
                  <p className={`rounded-md px-3 py-1 text-center text-[11px] font-extrabold uppercase sm:text-sm ${hourly.pill}`}>Flexible Service Features</p>
                  <ul className="mt-2.5 space-y-1.5 sm:mt-3 sm:space-y-2.5">
                    {content.hourly.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-1.5 text-[11px] leading-snug text-[#0F2A57] sm:gap-2.5 sm:text-sm">
                        <Check aria-hidden="true" className={`mt-0.5 h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4 ${hourly.check}`} strokeWidth={3} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </PhoneCollapse>
            </article>
          )}
        </div>
        {others.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-bold sm:mt-8">
            <p className="w-full text-center text-slate-500">Also available for this service</p>
            {others.map((option) => (
              <Link key={option} href={start(option)} className="inline-flex min-h-10 items-center rounded-full border border-slate-300 bg-white px-4 hover:border-[#1B47A8]">{option}</Link>
            ))}
          </div>
        )}
        <p className="mt-4 text-center text-xs text-slate-500 sm:mt-6">Final eligibility and pricing require a service-scope review.</p>
      </div>
    </section>
  );
}
