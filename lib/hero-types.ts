// The top section ("hero") of every public page. Client-safe: used by the pages, the admin editor and the API.

export const HERO_TITLE_MAX = 50;
export const HERO_DESCRIPTION_MAX = 200;
export const HERO_BADGE_MAX = 60;
export const HERO_BUTTON_MAX = 30;
export const HERO_POINT_MAX = 70;
export const HERO_POINTS_MAX = 6;
/** Longest picture (as base64 text) one upload may have: about 1 MB of file. */
export const HERO_IMAGE_MAX = 1_400_000;

/** These three home page buttons keep their names and places whatever the title and description say. */
export const FIXED_HOME_BUTTONS = { start: 'Start Learning', courses: 'Explore Courses', bookkeeping: 'Bookkeeping' } as const;

export type HeroContent = {
  badgeText: string;
  /** Home page only: where "Start Learning" goes. */
  badgeLink: string;
  headline: string;
  description: string;
  /** Ticked lines under the description. */
  points: string[];
  cta1Text: string;
  /** Empty means the page's own link (the consultation form on an industry page). */
  cta1Link: string;
  cta2Text: string;
  cta2Link: string;
  /** Small line under the buttons. */
  note: string;
  /** One picture holding the background and everything on it, for computers (1920 × 960). */
  imageUrl: string;
  /** The same for phones (900 × 1600). Empty shows the computer picture under the text. */
  mobileImageUrl: string;
  /** Colour of the text on the picture. */
  textTone: 'dark' | 'light';
  /** A cut-out photo saved before pictures became one image. Shown until a new picture is saved. */
  oldCutout?: string;
};

export type HeroPageInfo = { id: string; name: string; path: string; group: 'Main pages' | 'Industry pages' };

/** Letters as a person counts them, so an emoji is one and not two. */
export const textLength = (value: unknown) => Array.from(String(value ?? '').trim()).length;

/** A link an admin may put on a button. */
export const isSafeLink = (value: string) => /^(\/(?!\/)|#|https:\/\/)/.test(value);

/** What is wrong with a hero, in words an admin can act on, or '' when it can be saved. */
export function heroProblem(hero: HeroContent): string {
  if (!textLength(hero.headline)) return 'Write a title.';
  if (textLength(hero.headline) > HERO_TITLE_MAX) return `The title can have at most ${HERO_TITLE_MAX} characters.`;
  if (textLength(hero.description) > HERO_DESCRIPTION_MAX) return `The description can have at most ${HERO_DESCRIPTION_MAX} characters.`;
  if (textLength(hero.badgeText) > HERO_BADGE_MAX) return `The small line above the title can have at most ${HERO_BADGE_MAX} characters.`;
  if (hero.points.length > HERO_POINTS_MAX) return `Use at most ${HERO_POINTS_MAX} ticked lines.`;
  if (hero.points.some((point) => textLength(point) > HERO_POINT_MAX)) return `A ticked line can have at most ${HERO_POINT_MAX} characters.`;
  if ([hero.cta1Text, hero.cta2Text].some((label) => textLength(label) > HERO_BUTTON_MAX)) return `A button can have at most ${HERO_BUTTON_MAX} characters.`;
  if ([hero.badgeLink, hero.cta1Link, hero.cta2Link].some((link) => link && !isSafeLink(link))) return 'A link starts with / (a page of this site), # (a place on the page) or https://.';
  if ([hero.imageUrl, hero.mobileImageUrl].some((picture) => picture.length > HERO_IMAGE_MAX)) return 'That picture is too large. Try a smaller one.';
  return '';
}
