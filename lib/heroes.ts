import { kvGet, kvSet } from '@/lib/kv-store';
import { industries } from '@/lib/bookkeeping/industries';
import { pictureAddress } from '@/lib/media-store';
import { heroProblem, type HeroContent, type HeroPageInfo } from '@/lib/hero-types';

const base = (page: string, content: Partial<HeroContent> & Pick<HeroContent, 'headline' | 'description'>): HeroContent => ({
  badgeText: '', badgeLink: '', points: [], cta1Text: '', cta1Link: '', cta2Text: '', cta2Link: '', note: '', textTone: 'dark',
  imageUrl: `/images/hero/${page}.webp`,
  mobileImageUrl: `/images/hero/${page}-mobile.webp`,
  ...content,
});

const MAIN: { info: HeroPageInfo; content: HeroContent }[] = [
  {
    info: { id: 'home', name: 'Home', path: '/', group: 'Main pages' },
    content: base('home', {
      badgeLink: '/courses',
      headline: 'Build Your Skills. Bridge the Gap to Your Future.',
      description: 'Learn practical skills, follow structured lessons, and turn your knowledge into real-world progress. Career Bridge.Studio brings courses, assessments, and learning progress together in one place.',
      cta1Link: '#courses',
      cta2Link: '/bookkeeping',
    }),
  },
  {
    info: { id: 'bookkeeping', name: 'Bookkeeping', path: '/bookkeeping', group: 'Main pages' },
    content: base('bookkeeping', {
      badgeText: 'BOOKKEEPING SERVICES FOR YOUR BUSINESS',
      headline: 'Your Books, Organized. Your Business, Clearer.',
      description: 'Reliable bookkeeping and clear financial reports to help you understand your business finances.',
      points: ['Bookkeeping support for your business', 'Organized records and monthly reports', 'Clear income and expense tracking', 'Convenient online communication'],
      cta1Text: 'Book a Consultation', cta1Link: '/contact?service=Bookkeeping#contact',
      cta2Text: 'View Pricing', cta2Link: '#pricing',
      note: 'A 15-minute consultation. We confirm the time with you.',
    }),
  },
  {
    info: { id: 'courses', name: 'All Courses', path: '/courses', group: 'Main pages' },
    content: base('courses', {
      badgeText: 'EXPLORE OUR COURSES',
      headline: 'Find the Right Course for Your Next Step',
      description: 'Explore structured learning programmes designed to build knowledge, develop practical skills, and support your learning goals.',
    }),
  },
  {
    info: { id: 'about', name: 'About', path: '/about', group: 'Main pages' },
    content: base('about', {
      badgeText: 'ABOUT US',
      headline: 'Practical skills for your next career step.',
      description: 'Career Bridge.Studio helps learners build job-ready skills in accounting, business finance, and digital work — and helps businesses keep their books in order.',
    }),
  },
  {
    info: { id: 'verify-certificate', name: 'Verify a Certificate', path: '/verify-certificate', group: 'Main pages' },
    content: base('verify-certificate', {
      badgeText: 'Public Credential Verification Registry',
      headline: 'Verify a Certificate',
      description: 'Enter the unique Certificate ID printed on any Career Bridge.Studio certificate to confirm it was issued by us.',
    }),
  },
];

const HEROES = new Map<string, { info: HeroPageInfo; content: HeroContent }>([
  ...MAIN.map((page) => [page.info.id, page] as const),
  ...industries.map((industry) => [industry.slug, {
    info: { id: industry.slug, name: industry.name, path: `/bookkeeping/${industry.slug}`, group: 'Industry pages' },
    content: base(industry.slug, {
      badgeText: industry.hero.eyebrow || '',
      headline: industry.hero.title,
      description: industry.hero.description,
      points: industry.hero.bullets,
      cta1Text: industry.hero.ctaLabel,
      note: industry.hero.ctaNote,
    }),
  }] as const),
]);

export const heroPages = () => [...HEROES.values()].map((page) => page.info);
export const heroDefaults = (page: string) => HEROES.get(page)?.content ?? null;

// The home hero keeps the key it always had, so what was saved before still shows.
const keyOf = (page: string) => (page === 'home' ? 'cms-hero' : `cms-hero-${page}`);

const text = (value: unknown, fallback: string) => (typeof value === 'string' ? value : fallback);

/** What visitors see at the top of a page: the saved text over the built-in one. */
export async function getHero(page: string): Promise<HeroContent> {
  const defaults = heroDefaults(page);
  if (!defaults) throw new Error(`There is no hero called "${page}".`);
  const saved = await kvGet<Partial<HeroContent> | null>(keyOf(page), null);
  if (!saved) return defaults;
  // Records from before pictures became one image have no list of ticked lines, and hold only the cut-out person.
  const old = !Array.isArray(saved.points);
  const oldPicture = old && saved.imageUrl && saved.imageUrl !== '/images/student.png' ? saved.imageUrl : '';
  return {
    badgeText: text(saved.badgeText, defaults.badgeText),
    badgeLink: text(saved.badgeLink, defaults.badgeLink),
    headline: text(saved.headline, defaults.headline) || defaults.headline,
    description: text(saved.description, defaults.description),
    points: old ? defaults.points : saved.points!.map(String),
    cta1Text: text(saved.cta1Text, defaults.cta1Text),
    cta1Link: text(saved.cta1Link, defaults.cta1Link),
    cta2Text: text(saved.cta2Text, defaults.cta2Text),
    cta2Link: text(saved.cta2Link, defaults.cta2Link),
    note: text(saved.note, defaults.note),
    imageUrl: old ? defaults.imageUrl : text(saved.imageUrl, defaults.imageUrl) || defaults.imageUrl,
    mobileImageUrl: old ? defaults.mobileImageUrl : text(saved.mobileImageUrl, defaults.mobileImageUrl),
    textTone: saved.textTone === 'light' ? 'light' : 'dark',
    ...(oldPicture ? { oldCutout: oldPicture } : {}),
  };
}

/** Checks and saves one page's hero. Throws an Error with a sentence for the admin when something is wrong. */
export async function saveHero(page: string, input: Record<string, unknown>): Promise<HeroContent> {
  const defaults = heroDefaults(page);
  if (!defaults) throw new Error('Choose a page first.');
  const line = (name: keyof HeroContent) => text(input[name], '').trim();
  const hero: HeroContent = {
    badgeText: line('badgeText'), badgeLink: line('badgeLink'), headline: line('headline'), description: line('description'),
    points: Array.isArray(input.points) ? input.points.map((point) => String(point).trim()).filter(Boolean) : [],
    cta1Text: line('cta1Text'), cta1Link: line('cta1Link'), cta2Text: line('cta2Text'), cta2Link: line('cta2Link'),
    note: line('note').slice(0, 160),
    imageUrl: line('imageUrl'), mobileImageUrl: line('mobileImageUrl'),
    textTone: input.textTone === 'light' ? 'light' : 'dark',
  };
  if (page === 'home') hero.cta2Link = '/bookkeeping';
  const problem = heroProblem(hero);
  if (problem) throw new Error(problem);
  hero.imageUrl = await pictureAddress(hero.imageUrl, defaults.imageUrl);
  hero.mobileImageUrl = await pictureAddress(hero.mobileImageUrl);
  await kvSet(keyOf(page), { ...hero, updatedAt: new Date().toISOString() });
  return hero;
}
