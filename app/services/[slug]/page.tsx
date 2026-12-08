import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import FloatingNavbar from '@/components/english/FloatingNavbar';
import EnglishFooter from '@/components/english/EnglishFooter';
import ServiceIconView from '@/components/bookkeeping/ServiceIconView';
import { INDUSTRY_ICONS } from '@/components/bookkeeping/industry/PicturePanel';
import { getBookkeepingContent } from '@/lib/bookkeeping-content';
import { getBlogArticles } from '@/lib/cms-db';
import { activeServices, INDUSTRY_AVAILABILITY } from '@/lib/bookkeeping-types';
import { BOOKKEEPING_NAV, MORE_INDUSTRIES, SELECTOR_INDUSTRIES, chosenSector } from '@/lib/bookkeeping/shared';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

async function findService(slug: string) {
  const content = await getBookkeepingContent();
  return { content, service: activeServices(content).find((item) => item.slug === slug) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const { service } = await findService(params.slug);
  if (!service) return { title: 'Bookkeeping — Career Bridge.Studio' };
  const { seo } = service;
  return {
    title: seo.title || `${service.name} — Career Bridge.Studio`,
    description: seo.description || service.shortDescription,
    keywords: seo.keywords || undefined,
    alternates: { canonical: seo.canonical || `/services/${service.slug}` },
    robots: { index: seo.index, follow: true },
  };
}

/** A service's "Read More": its details, then "Select your business industry" (client PDF page 56). */
export default async function BookkeepingServicePage(props: Props) {
  const params = await props.params;
  const { content, service } = await findService(params.slug);
  // A service that was renamed, switched off or removed leads back to the list.
  if (!service) {
    if (!/^[a-z0-9-]+$/.test(params.slug)) notFound();
    redirect('/bookkeeping#pricing');
  }

  const articles = (await getBlogArticles()).filter((item) => item.serviceSlug === service.slug && item.title && item.slug).slice(0, 4);

  // "Other Industries is always available."
  const offered = SELECTOR_INDUSTRIES.filter((item) => item.label === 'Other Industries' || item.availability.some((name) => service.industries.includes(name)));
  const added = content.extraIndustries.filter((name) => !INDUSTRY_AVAILABILITY.includes(name) && service.industries.includes(name));
  const choices = [
    ...offered.filter((item) => item.label !== 'Other Industries'),
    ...added.map((name) => ({ label: name, slug: 'other-industries' })),
    ...offered.filter((item) => item.label === 'Other Industries'),
  ];
  const href = (industry: string, label?: string) => {
    const query = new URLSearchParams({ service: service.slug });
    if (label && chosenSector(label, industry, content.extraIndustries)) query.set('sector', label);
    return `/bookkeeping/${industry}?${query}`;
  };
  const more = MORE_INDUSTRIES.filter((item) => item.availability.some((name) => service.industries.includes(name)));
  const paragraphs = service.fullDescription.split(/\n+/).map((line) => line.trim()).filter((line) => line && line !== service.shortDescription);

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#111827]">
      <FloatingNavbar items={BOOKKEEPING_NAV} />
      <section className="bg-gradient-to-b from-[#FACC15] via-[#FACC15] to-[#EAB308] px-4 pb-8 pt-28 sm:px-6 sm:pb-14 sm:pt-32 lg:pt-36">
        <div className="mx-auto max-w-5xl">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1 text-[11px] font-bold text-[#111827]/70 sm:text-xs">
              <li><Link href="/" className="inline-flex min-h-8 items-center hover:text-[#111827]">Home</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              <li><Link href="/bookkeeping#pricing" className="inline-flex min-h-8 items-center hover:text-[#111827]">Bookkeeping Services</Link></li>
              <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              <li aria-current="page" className="text-[#111827]">{service.name}</li>
            </ol>
          </nav>
          <div className="mt-3 flex items-start gap-3 sm:mt-6 sm:gap-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#111827] text-[#FACC15] sm:h-20 sm:w-20 sm:rounded-3xl"><ServiceIconView icon={service.icon} image={service.iconImage} className="h-6 w-6 sm:h-10 sm:w-10" /></span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#111827]/70">{service.badge || service.category}</p>
              <h1 className="mt-1 font-display text-[1.75rem] font-extrabold leading-tight tracking-tight sm:mt-2 sm:text-5xl">{service.name}</h1>
              <p className="mt-2 max-w-2xl text-[13px] font-medium leading-relaxed text-[#111827]/80 sm:mt-3 sm:text-base">{service.shortDescription}</p>
              <a href="#select-industry" className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#111827] px-6 text-sm font-extrabold text-white hover:bg-black sm:mt-6"><span>View Details &amp; Pricing</span><ArrowRight aria-hidden="true" className="h-4 w-4" /></a>
            </div>
          </div>
        </div>
      </section>

      <main>
        {(service.thumbnail || paragraphs.length > 0 || service.features.length > 0) && (
          <section className="bg-white px-4 py-8 sm:px-6 sm:py-14">
            <div className="mx-auto max-w-3xl space-y-4">
              {service.thumbnail && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={service.thumbnail} alt="" className="aspect-video w-full rounded-3xl object-cover" />
              )}
              {paragraphs.map((line, index) => <p key={index} className="text-sm leading-relaxed text-slate-700 sm:text-base">{line}</p>)}
              {service.features.length > 0 && (
                <ul className="grid grid-cols-2 gap-2.5 sm:gap-4">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 rounded-2xl border border-slate-200 bg-[#f5f7fa] p-3 text-xs font-semibold sm:p-4 sm:text-sm">
                      <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" strokeWidth={2.5} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        <section id="select-industry" className="scroll-mt-28 px-4 py-10 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center font-display text-2xl font-extrabold tracking-tight sm:text-4xl">Select Your Business Industry</h2>
            <p className="mx-auto mt-2 max-w-2xl text-center text-[13px] text-slate-600 sm:mt-3 sm:text-base">Choose your industry to see the service details, pricing and assessment for your business.</p>
            <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-10 sm:gap-4 lg:grid-cols-3">
              {choices.map((choice) => {
                const Icon = INDUSTRY_ICONS[choice.slug] || INDUSTRY_ICONS['other-industries'];
                return (
                  <li key={choice.label}>
                    <Link href={href(choice.slug, choice.label)} className="group flex h-full min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-2 py-3 text-center shadow-sm transition hover:-translate-y-1 hover:border-[#FACC15] hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] sm:min-h-32 sm:rounded-3xl sm:px-5 sm:py-6">
                      <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEF9C3] text-[#A16207] group-hover:bg-[#FACC15] group-hover:text-[#111827] sm:h-12 sm:w-12 sm:rounded-2xl"><Icon className="h-5 w-5 sm:h-6 sm:w-6" /></span>
                      <span className="font-display text-xs font-extrabold leading-snug [overflow-wrap:anywhere] sm:text-lg">{choice.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            {more.length > 0 && (
              <>
                <h3 className="mt-6 text-center text-xs font-extrabold uppercase tracking-[0.16em] text-slate-500 sm:mt-10">More industry pages</h3>
                <ul className="mt-3 flex flex-wrap justify-center gap-2">
                  {more.map((item) => (
                    <li key={item.slug}>
                      <Link href={href(item.slug)} className="inline-flex min-h-10 items-center rounded-full border border-slate-300 bg-white px-4 text-xs font-bold hover:border-[#111827] sm:text-sm">{item.label}</Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>
        {articles.length > 0 && (
          <section className="bg-white px-4 py-8 sm:px-6 sm:py-14">
            <div className="mx-auto max-w-5xl">
              <h2 className="text-center font-display text-2xl font-extrabold tracking-tight sm:text-4xl">Related Articles</h2>
              <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-10 sm:gap-4">
                {articles.map((article) => (
                  <li key={article.slug}>
                    <Link href={`/latest/${article.slug}`} className="flex h-full flex-col gap-1.5 rounded-2xl border border-slate-200 bg-[#f5f7fa] p-3 hover:border-[#FACC15] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FACC15] sm:rounded-3xl sm:p-6">
                      <span className="font-display text-xs font-extrabold leading-snug [overflow-wrap:anywhere] sm:text-lg">{article.title}</span>
                      <span className="line-clamp-3 text-xs text-slate-600 sm:text-sm">{article.excerpt}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <EnglishFooter />
    </div>
  );
}
