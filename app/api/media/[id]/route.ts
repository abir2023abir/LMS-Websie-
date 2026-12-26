import { readMedia } from '@/lib/media-store';

// Pictures uploaded in the admin panel. The address changes with the picture, so it can be kept for a year.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const picture = await readMedia((await params).id).catch(() => null);
  if (!picture) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return new Response(picture.bytes, {
    headers: { 'Content-Type': picture.type, 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' },
  });
}
