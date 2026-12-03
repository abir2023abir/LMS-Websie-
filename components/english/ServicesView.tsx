import Link from 'next/link';
import {
  BarChart3,
  Check,
  ChevronsRight,
  Clock3,
  Layers3,
  Star,
  UsersRound,
} from 'lucide-react';
import FloatingNavbar from '@/components/english/FloatingNavbar';
import EnglishFooter from '@/components/english/EnglishFooter';
import {
  money,
  monthlyPlans,
  singleSessions,
  yearlyFull,
  yearlySale,
  type ServiceOffer,
} from '@/lib/service-catalog';

function GetStarted({ href, popular = false }: { href: string; popular?: boolean }) {
  return (
    <Link
      href={href}
      className={`mt-6 flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-extrabold transition-all ${
        popular
          ? 'border-[#1769aa] bg-[#1769aa] text-white shadow-[0_8px_18px_rgba(23,105,170,.18)] hover:bg-[#12578f]'
          : 'border-[#b9c6d2] text-[#16324f] hover:border-[#16324f] hover:bg-[#16324f] hover:text-white'
      }`}
    >
      Get Started <ChevronsRight className="h-4 w-4" />
    </Link>
  );
}

function Included({ features }: { features: string[] }) {
  return (
    <div className="mt-6 border-t border-[#dfe7ee] pt-5">
      <div className="text-sm font-extrabold uppercase tracking-wide text-[#16324f]">Package features</div>
      <ul className="mt-4 space-y-3">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-[13px] font-medium leading-snug text-[#405366]">
            <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#1769aa]" strokeWidth={3} />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MonthlyCard({ plan }: { plan: ServiceOffer }) {
  const icon =
    plan.id === 'speaking' ? (
      <Layers3 className="h-7 w-7" />
    ) : plan.id === 'fluency' ? (
      <BarChart3 className="h-7 w-7" />
    ) : (
      <UsersRound className="h-7 w-7" />
    );

  return (
    <article
      className={`relative flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] bg-white px-5 pb-6 pt-7 sm:px-6 ${
        plan.popular
          ? 'border-[3px] border-[#1769aa] shadow-[0_14px_34px_rgba(28,73,111,.14)] lg:-mt-3 lg:mb-[-12px]'
          : 'border border-[#cbd6df] shadow-[0_8px_24px_rgba(28,73,111,.07)]'
      }`}
    >
      {plan.popular && (
        <div className="absolute inset-x-0 top-0 flex h-10 items-center justify-center gap-2 bg-[#1769aa] text-[12px] font-extrabold uppercase tracking-wide text-white">
          <Star className="h-4 w-4 fill-current" />
          Most Popular
        </div>
      )}
      <div className={plan.popular ? 'mt-10' : ''}>
        <div className="flex items-center gap-4">
          <div className={`grid h-12 w-12 flex-shrink-0 place-items-center rounded-full ${
            plan.popular ? 'bg-[#eaf3fb] text-[#1769aa]' : 'bg-[#edf3f7] text-[#1769aa]'
          }`}>
            {icon}
          </div>
          <h2 className="font-display text-[20px] font-extrabold uppercase leading-[1.05] text-[#16324f]">{plan.name}</h2>
        </div>
        <p className="mt-5 min-h-[54px] text-[13px] font-medium leading-relaxed text-[#405366]">{plan.tagline}</p>
        <div className="-mx-5 mt-5 border-y border-[#dfe7ee] bg-[#f7fafd] px-5 py-5 text-center sm:-mx-6 sm:px-6">
          <div className="font-display text-[38px] font-extrabold leading-none tracking-tight text-[#16324f]">
            {money(plan.price)}
            <span className="ml-1 text-[16px] font-bold">/MONTH</span>
          </div>
          <div className="mt-2 text-[11px] font-bold uppercase tracking-wide text-[#8090a0]">Monthly price</div>
        </div>
        <GetStarted href={`/services/apply/${plan.id}?billing=month`} popular={plan.popular} />
        <Included features={plan.features} />
      </div>
    </article>
  );
}

function YearlyCard({ plan }: { plan: ServiceOffer }) {
  return (
    <article className="flex h-full flex-col rounded-[18px] border border-[#cbd6df] bg-white px-5 py-6 shadow-[0_8px_24px_rgba(28,73,111,.06)] sm:px-6">
      <h2 className="font-display text-lg font-extrabold text-[#16324f]">{plan.name}</h2>
      <div className="mt-4 flex items-end gap-2">
        <span className="text-slate-400 line-through text-base">{money(yearlyFull(plan.price))}</span>
        <span className="font-display font-bold text-[#16324f] text-[2rem] leading-none">
          {money(yearlySale(plan.price))}
          <span className="text-lg">/yr</span>
        </span>
      </div>
      <div className="mt-2 text-sm font-semibold text-[#1f9d55]">20% off a 12-month plan</div>
      <GetStarted href={`/services/apply/${plan.id}?billing=year`} />
    </article>
  );
}

export default function ServicesView() {
  return (
    <div className="min-h-screen bg-[#f4f7fa] text-[#16324f] selection:bg-[#FACC15] selection:text-[#111827]">
      <FloatingNavbar />

      <main className="mx-auto max-w-[1180px] px-4 pb-20 pt-28 sm:px-6 lg:px-8 lg:pt-32">
        <div className="mb-11 text-center">
          <div className="flex items-center justify-center gap-4">
            <span className="hidden h-px w-24 bg-[#9ba9b6] sm:block" />
            <span className="text-[13px] font-extrabold uppercase tracking-[0.22em] text-[#405366]">Our Services</span>
            <span className="hidden h-px w-24 bg-[#9ba9b6] sm:block" />
          </div>
          <h1 className="mx-auto mt-3 max-w-4xl font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#16324f] sm:text-4xl lg:text-[42px]">
            Choose the Right Learning Plan<br className="hidden sm:block" /> for Your Goals.
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm font-medium leading-relaxed text-[#405366] sm:text-[15px]">
            Choose a plan based on your learning needs, weekly availability, and the level of personal support you want.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-4">
          {monthlyPlans.map((plan) => (
            <MonthlyCard key={plan.id} plan={plan} />
          ))}
          <article className="flex h-full flex-col rounded-[22px] border border-[#cbd6df] bg-white px-5 pb-6 pt-7 shadow-[0_8px_24px_rgba(28,73,111,.07)] sm:px-6">
            <div className="flex items-center gap-4">
              <div className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-full bg-[#edf8f0] text-[#1f7a45]">
                <Clock3 className="h-7 w-7" />
              </div>
              <h2 className="font-display text-[20px] font-extrabold uppercase leading-[1.05] text-[#16324f]">One-Time Sessions</h2>
            </div>
            <p className="mt-5 min-h-[54px] text-[13px] font-medium leading-relaxed text-[#405366]">
              Flexible support when you need focused help for a specific goal.
            </p>
            <div className="-mx-5 mt-5 border-y border-[#dfe7ee] bg-[#f7faf8] px-5 py-5 text-center sm:-mx-6 sm:px-6">
              <div className="font-display text-[34px] font-extrabold leading-none tracking-tight text-[#16324f]">FROM {money(20)}</div>
              <div className="mt-2 text-[11px] font-bold uppercase tracking-wide text-[#8090a0]">Pay per session</div>
            </div>
            <GetStarted href="#single-sessions" />
            <div className="mt-6 border-t border-[#dfe7ee] pt-5">
              <div className="text-sm font-extrabold uppercase tracking-wide text-[#16324f]">Flexible features</div>
              <ul className="mt-4 space-y-3">
                {['Choose one focused session', 'Flexible booking and timing', 'Personalized teacher guidance'].map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-[13px] font-medium leading-snug text-[#405366]">
                    <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#1f7a45]" strokeWidth={3} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>

        <h2 className="mt-16 text-center font-display text-xl font-extrabold text-[#16324f] sm:text-2xl">
          Prefer to pay for the year? Save 20%.
        </h2>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {monthlyPlans.map((plan) => (
            <YearlyCard key={plan.id} plan={plan} />
          ))}
        </div>

        <h2 id="single-sessions" className="mt-14 scroll-mt-28 text-center font-display font-bold text-xl text-[#16324f]">
          Or book one session
        </h2>
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
          {singleSessions.map((item) => (
            <article key={item.id} className="flex h-full flex-col bg-white rounded-2xl border border-[#e4ebf1] px-6 py-7">
              <h3 className="font-display font-bold text-xl text-[#16324f]">{item.name}</h3>
              <p className="mt-1 text-sm text-[#6b7c8a]">{item.tagline}</p>
              <div className="mt-6 font-display font-bold text-3xl text-[#16324f]">
                {money(item.price)}
                <span className="text-sm font-semibold text-[#6b7c8a] ml-2">{item.time}</span>
              </div>
              <GetStarted href={`/services/apply/${item.id}`} />
            </article>
          ))}
        </div>
      </main>

      <EnglishFooter />
    </div>
  );
}
