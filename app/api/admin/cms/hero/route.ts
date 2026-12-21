import { NextRequest, NextResponse } from 'next/server';
import { getHeroContent, saveHeroContent } from '@/lib/cms-db';
import { requireAdminWrite } from '@/lib/admin-guard';
import { kvHealth } from '@/lib/kv-store';

export async function GET() {
  try {
    const content = await getHeroContent();
    return NextResponse.json({ content });
  } catch (error) {
    console.error('Error fetching hero content:', error);
    return NextResponse.json({ error: 'Failed to fetch hero content' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const denied = await requireAdminWrite('Landing Page CMS');
    if (denied) return denied;

    // On Vercel a save without the Supabase key lands in a temporary folder that is lost and is not shared
    // between servers, so the picture would look saved but never change. Say so instead.
    const health = await kvHealth();
    if (process.env.VERCEL && health.mode === 'file') {
      return NextResponse.json(
        { error: 'This site cannot save changes yet: SUPABASE_SERVICE_ROLE_KEY is not set for this deployment (Vercel → Settings → Environment Variables, include Preview).' },
        { status: 503 },
      );
    }
    if (!health.ok) {
      return NextResponse.json({ error: health.message || 'The storage is not ready.' }, { status: 503 });
    }

    const data = await request.json();
    if (typeof data?.imageUrl === 'string' && data.imageUrl.startsWith('data:image/') && data.imageUrl.length > 450000) {
      return NextResponse.json({ error: 'That picture is too large to save. Try a smaller one.' }, { status: 413 });
    }
    const id = await saveHeroContent(data);

    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error('Error saving hero content:', error);
    return NextResponse.json({ error: 'Failed to save hero content' }, { status: 500 });
  }
}
