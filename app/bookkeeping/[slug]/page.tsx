import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import IndustryPage from '@/components/bookkeeping/IndustryPage';
import { getBookkeepingContent } from '@/lib/bookkeeping-content';
import { activeServices } from '@/lib/bookkeeping-types';
import { getIndustry } from '@/lib/bookkeeping/industries';
import { chosenSector } from '@/lib/bookkeeping/shared';

export const dynamic = 'force-dynamic';

type Props = { params: { slug: string }; searchParams?: { service?: string | string[]; sector?: string | string[] } };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const industry = getIndustry(params.slug);
  if (!industry) return { title: 'Bookkeeping — Career Bridge.Studio' };
  const service = activeServices(await getBookkeepingContent()).find((item) => item.slug === searchParams?.service);
  // "Industry SEO overrides" on a service names the industry in the page title.
  const title = service?.seo.industryOverrides ? `${service.name} for ${industry.name}` : `${industry.name} Bookkeeping`;
  return {
    title: `${title} — Career Bridge.Studio`,
    description: industry.summary,
    alternates: { canonical: `/bookkeeping/${industry.slug}` },
  };
}

export default async function BookkeepingIndustryPage({ params, searchParams }: Props) {
  const industry = getIndustry(params.slug);
  if (!industry) notFound();
  const content = await getBookkeepingContent();
  // The service chosen with "Read More" travels in the address.
  const service = activeServices(content).find((item) => item.slug === searchParams?.service);
  const sector = chosenSector(searchParams?.sector, industry.slug, content.extraIndustries);
  return <IndustryPage industry={industry} content={content} service={service} sector={sector} />;
}
