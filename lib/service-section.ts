// The Services section of the home page. Client-safe: used by the page, the editor and the API.
import { isSafeLink, textLength } from '@/lib/hero-types';

/** Title and description lengths. For a title of exactly 50, set SERVICE_TITLE_MIN to 50. */
export const SERVICE_TITLE_MIN: number = 35;
export const SERVICE_TITLE_MAX: number = 50;
export const SERVICE_DESCRIPTION_MIN = 200;
export const SERVICE_DESCRIPTION_MAX = 250;
export const SERVICE_TILES_MAX = 8;

export const SERVICE_TILE_ICONS = { book: 'Book', receipt: 'Receipt', calculator: 'Calculator', wallet: 'Wallet', chart: 'Chart', people: 'People' } as const;
export type ServiceTileIcon = keyof typeof SERVICE_TILE_ICONS;

export type ServiceSectionContent = {
  title: string;
  description: string;
  imageUrl: string;
  buttonText: string;
  buttonLink: string;
  tiles: { name: string; icon: ServiceTileIcon; link: string }[];
  /** Line under the tiles. */
  closing: string;
};

export const defaultServiceSection: ServiceSectionContent = {
  title: 'Your Business Finance, Managed by Trusted Experts.',
  description: 'Get professional consultancy services in one place. Simplify your business finances with expert guidance and reliable solutions, from daily bookkeeping and payroll to tax support and clear monthly financial reports.',
  imageUrl: '/images/service-section.webp',
  buttonText: 'Explore',
  buttonLink: '/bookkeeping',
  tiles: [
    { name: 'Bookkeeping', icon: 'book', link: '/bookkeeping' },
    { name: 'Tax', icon: 'receipt', link: '/bookkeeping' },
    { name: 'Accounting', icon: 'calculator', link: '/bookkeeping' },
    { name: 'Payroll', icon: 'wallet', link: '/bookkeeping' },
  ],
  closing: 'From daily bookkeeping to financial planning, get the professional business support your business needs to grow.',
};

/** What is wrong with the section, in words an admin can act on, or '' when it can be saved. */
export function serviceSectionProblem(section: ServiceSectionContent): string {
  const title = textLength(section.title);
  const description = textLength(section.description);
  if (title < SERVICE_TITLE_MIN || title > SERVICE_TITLE_MAX) return `The title needs ${SERVICE_TITLE_MIN === SERVICE_TITLE_MAX ? `exactly ${SERVICE_TITLE_MAX}` : `${SERVICE_TITLE_MIN}–${SERVICE_TITLE_MAX}`} characters. It has ${title}.`;
  if (description < SERVICE_DESCRIPTION_MIN || description > SERVICE_DESCRIPTION_MAX) return `The description needs ${SERVICE_DESCRIPTION_MIN}–${SERVICE_DESCRIPTION_MAX} characters. It has ${description}.`;
  if (section.buttonText.trim() && !isSafeLink(section.buttonLink)) return 'The button link starts with /, # or https://.';
  if (section.tiles.length > SERVICE_TILES_MAX) return `Use at most ${SERVICE_TILES_MAX} services.`;
  if (section.tiles.some((tile) => !tile.name.trim())) return 'Every service needs a name.';
  if (section.tiles.some((tile) => !isSafeLink(tile.link))) return 'Every service link starts with /, # or https://.';
  return '';
}
