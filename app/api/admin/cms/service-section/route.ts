import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, requireAdminWrite } from '@/lib/admin-guard';
import { storageProblem } from '@/lib/cms-save-check';
import { getServiceSection, saveServiceSection } from '@/lib/service-section-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const blocked = await requireAdmin('Landing Page CMS');
  if (blocked) return blocked;
  return NextResponse.json({ content: await getServiceSection() });
}

export async function POST(request: NextRequest) {
  const blocked = (await requireAdminWrite('Landing Page CMS')) || (await storageProblem());
  if (blocked) return blocked;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'The form is incomplete. Reload the page and try again.' }, { status: 400 });
  try {
    return NextResponse.json({ success: true, content: await saveServiceSection(body) });
  } catch (error) {
    console.error('Services section save failed:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not save the section.' }, { status: 400 });
  }
}
