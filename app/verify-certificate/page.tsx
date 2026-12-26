import type { Metadata } from 'next';
import VerifyCertificate from '@/components/courses/VerifyCertificate';
import { getHero } from '@/lib/heroes';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Verify a Certificate — Career Bridge.Studio',
  description: 'Check that a Career Bridge.Studio certificate was issued by us.',
};

export default async function VerifyCertificatePage() {
  return <VerifyCertificate hero={await getHero('verify-certificate')} />;
}
