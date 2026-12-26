import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, requireAdminWrite } from '@/lib/admin-guard';
import { storageProblem } from '@/lib/cms-save-check';
import { samplesOn, setSamples } from '@/lib/sample-content';

export const dynamic = 'force-dynamic';

export async function GET() {
  const blocked = await requireAdmin('Landing Page CMS');
  if (blocked) return blocked;
  return NextResponse.json({ on: await samplesOn() });
}

export async function POST(request: NextRequest) {
  const blocked = (await requireAdminWrite('Landing Page CMS')) || (await storageProblem());
  if (blocked) return blocked;
  const body = await request.json().catch(() => null);
  if (typeof body?.on !== 'boolean') return NextResponse.json({ error: 'Choose on or off.' }, { status: 400 });
  try {
    await setSamples(body.on);
    return NextResponse.json({ success: true, on: body.on });
  } catch (error) {
    console.error('Sample content switch failed:', error);
    return NextResponse.json({ error: 'Could not save. Try again.' }, { status: 500 });
  }
}
