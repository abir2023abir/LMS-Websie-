import { createHash } from 'crypto';
import { kvReadOnce, kvSet } from '@/lib/kv-store';

// Pictures uploaded in the admin panel. Each one is its own record with its own address
// (/api/media/<id>), so a page only carries the address and browsers and the CDN keep the picture.
type Stored = { type: string; data: string };

const TYPES: Record<string, { ext: string; looksRight: (bytes: Buffer) => boolean }> = {
  'image/webp': { ext: 'webp', looksRight: (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' },
  'image/jpeg': { ext: 'jpg', looksRight: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/png': { ext: 'png', looksRight: (b) => b.subarray(1, 4).toString('latin1') === 'PNG' },
};

const ID = /^[a-f0-9]{32}\.(webp|jpg|png)$/;
const keyOf = (id: string) => `media-${id.replace('.', '-')}`;

/** Saves a picture sent as a data address and returns its web address. Throws when it is not a picture. */
export async function saveMedia(dataUrl: string): Promise<string> {
  const match = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/]+=*)$/.exec(dataUrl);
  const kind = match && TYPES[match[1]];
  const bytes = match ? Buffer.from(match[2], 'base64') : null;
  if (!match || !kind || !bytes || !kind.looksRight(bytes)) throw new Error('Choose a JPG, PNG or WebP picture.');
  // The name comes from the picture itself, so the same picture is stored once and an address never changes content.
  const id = `${createHash('sha256').update(bytes).digest('hex').slice(0, 32)}.${kind.ext}`;
  await kvSet<Stored>(keyOf(id), { type: match[1], data: match[2] });
  return `/api/media/${id}`;
}

export async function readMedia(id: string): Promise<{ type: string; bytes: Buffer<ArrayBuffer> } | null> {
  if (!ID.test(id)) return null;
  const saved = await kvReadOnce<Stored>(keyOf(id));
  if (!saved || !TYPES[saved.type]) return null;
  return { type: saved.type, bytes: Buffer.from(saved.data, 'base64') };
}

/** Turns what a form sent into an address that is safe to show: an upload is stored, a link is kept, anything else is dropped. */
export async function pictureAddress(value: unknown, fallback = ''): Promise<string> {
  const picture = typeof value === 'string' ? value.trim() : '';
  if (picture.startsWith('data:')) return saveMedia(picture);
  return /^(https:\/\/|\/(?!\/))/.test(picture) && picture.length <= 600 ? picture : fallback;
}
