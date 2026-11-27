import { kvGet, kvSet } from '@/lib/kv-store';
import { defaultBookkeepingContent, normalizeBookkeepingContent, type BookkeepingContent } from '@/lib/bookkeeping-types';

// Saved with kv-store so admin changes survive on Vercel.
const KEY = 'bookkeeping-content';

export async function getBookkeepingContent(): Promise<BookkeepingContent> {
  const saved = await kvGet<unknown>(KEY, null);
  return saved ? normalizeBookkeepingContent(saved) : defaultBookkeepingContent;
}

export async function saveBookkeepingContent(value: unknown): Promise<BookkeepingContent> {
  const content = normalizeBookkeepingContent(value);
  await kvSet(KEY, content);
  return content;
}
