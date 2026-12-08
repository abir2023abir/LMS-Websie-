/** Length limits for a blog article, shared by the admin form and the API. */
export const BLOG_TITLE_MIN = 10;
export const BLOG_TITLE_MAX = 70;
export const BLOG_DESCRIPTION_MAX = 160;

/** Returns what is wrong with an article's title or description, or '' when both are fine. */
export function blogLengthError(title: unknown, excerpt: unknown): string {
  const name = String(title ?? '').trim();
  if (name.length < BLOG_TITLE_MIN) return `The title needs at least ${BLOG_TITLE_MIN} characters.`;
  if (name.length > BLOG_TITLE_MAX) return `The title can have at most ${BLOG_TITLE_MAX} characters.`;
  if (String(excerpt ?? '').trim().length > BLOG_DESCRIPTION_MAX) return `The description can have at most ${BLOG_DESCRIPTION_MAX} characters.`;
  return '';
}
