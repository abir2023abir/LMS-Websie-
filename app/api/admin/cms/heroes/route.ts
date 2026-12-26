import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, requireAdminWrite } from '@/lib/admin-guard';
import { storageProblem } from '@/lib/cms-save-check';
import { getHero, heroDefaults, heroPages, saveHero } from '@/lib/heroes';

export const dynamic = 'force-dynamic';

/** Without ?page= the list of pages; with it, that page's hero and its built-in version. */
export async function GET(request: NextRequest) {
  const blocked = await requireAdmin('Landing Page CMS');
  if (blocked) return blocked;
  const page = request.nextUrl.searchParams.get('page');
  if (!page) return NextResponse.json({ pages: heroPages() });
  const defaults = heroDefaults(page);
  if (!defaults) return NextResponse.json({ error: 'This page has no hero section.' }, { status: 404 });
  return NextResponse.json({ content: await getHero(page), defaults });
}

export async function POST(request: NextRequest) {
  const blocked = (await requireAdminWrite('Landing Page CMS')) || (await storageProblem());
  if (blocked) return blocked;
  const body = await request.json().catch(() => null);
  if (!body || typeof body.page !== 'string' || !body.content || typeof body.content !== 'object') {
    return NextResponse.json({ error: 'The form is incomplete. Reload the page and try again.' }, { status: 400 });
  }
  try {
    return NextResponse.json({ success: true, content: await saveHero(body.page, body.content) });
  } catch (error) {
    // saveHero and the picture check throw plain sentences; a failed database write names itself too.
    console.error('Hero save failed:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not save the hero section.' }, { status: 400 });
  }
}
