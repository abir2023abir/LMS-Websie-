import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, requireAdminWrite } from '@/lib/admin-guard';
import { getBookkeepingContent, saveBookkeepingContent } from '@/lib/bookkeeping-content';

export const dynamic = 'force-dynamic';

export async function GET() {
  const blocked = await requireAdmin('Landing Page CMS');
  if (blocked) return blocked;
  return NextResponse.json({ content: await getBookkeepingContent() });
}

export async function POST(request: NextRequest) {
  const blocked = await requireAdminWrite('Landing Page CMS');
  if (blocked) return blocked;
  try {
    const body = await request.json();
    // A save without the service list would wipe it, so the whole page content is required.
    if (!body || !Array.isArray(body.services) || !Array.isArray(body.plans)) {
      return NextResponse.json({ error: 'The page content is incomplete. Reload the page and try again.' }, { status: 400 });
    }
    const content = await saveBookkeepingContent(body);
    return NextResponse.json({ success: true, content });
  } catch (error) {
    console.error('Error saving Bookkeeping page content:', error);
    return NextResponse.json({ error: 'Failed to save Bookkeeping page content' }, { status: 500 });
  }
}
