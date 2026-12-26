import { NextResponse } from 'next/server';
import { kvHealth } from '@/lib/kv-store';

/** On Vercel a save without the Supabase key lands in a folder that is soon wiped. Say so instead of "saved". */
export async function storageProblem(): Promise<NextResponse | null> {
  const health = await kvHealth();
  if (process.env.VERCEL && health.mode === 'file') {
    return NextResponse.json(
      { error: 'This site cannot save changes yet: SUPABASE_SERVICE_ROLE_KEY is not set for this deployment (Vercel → Settings → Environment Variables, include Preview).' },
      { status: 503 },
    );
  }
  if (!health.ok) return NextResponse.json({ error: health.message || 'The storage is not ready.' }, { status: 503 });
  return null;
}
