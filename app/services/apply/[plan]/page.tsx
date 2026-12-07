import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ServiceApplyView from '@/components/english/ServiceApplyView';
import { getOffer, priceLabel, type Billing } from '@/lib/service-catalog';

type Props = { params: Promise<{ plan: string }>; searchParams: Promise<{ billing?: string }> };

function billingOf(offerPeriod: string, raw?: string): Billing {
  if (offerPeriod === 'once') return 'once';
  return raw === 'year' ? 'year' : 'month';
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const offer = getOffer(params.plan);
  if (!offer) return { title: 'Service — Career Bridge.Studio' };
  const billing = billingOf(offer.period, searchParams.billing);
  return {
    title: `${offer.name} — ${priceLabel(offer, billing)} — Career Bridge.Studio`,
    description: offer.tagline,
  };
}

export default async function ApplyServicePage(props: Props) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const offer = getOffer(params.plan);
  if (!offer) notFound();
  return <ServiceApplyView offer={offer} billing={billingOf(offer.period, searchParams.billing)} />;
}
