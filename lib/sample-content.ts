import { kvGet, kvSet } from '@/lib/kv-store';
import type { BlogArticle, SuccessStory } from '@/lib/cms-db';
import type { ReviewPage } from '@/lib/reviews';

// Sample content for reviewing the layout. It is written here and never saved with real content, every
// item is labelled "Sample" on the page, and a part stops using it as soon as it has real content.

const KEY = 'cms-sample-content';

/** On while the site is being reviewed. The live site (Vercel production) starts with it off; the admin can switch either way. */
export async function samplesOn(): Promise<boolean> {
  const saved = await kvGet<{ on: boolean } | null>(KEY, null);
  return saved ? saved.on === true : process.env.VERCEL_ENV !== 'production';
}

export async function setSamples(on: boolean) {
  await kvSet(KEY, { on });
}

const picture = (name: string) => `/images/bookkeeping/${name}.jpg`;
/** A six-second clip made for this site, so the play button can be tried. */
const SAMPLE_VIDEO = '/videos/sample.mp4';

export type SampleStory = SuccessStory & { sample: true };

const story = (page: 'home' | 'bookkeeping', order: number, headline: string, caption: string, image: string, description = ''): SampleStory => ({
  id: `sample-${page}-${order}`, page, order, headline, caption, description, imageUrl: image, videoUrl: SAMPLE_VIDEO, sample: true,
});

/** Titles and topics from the client's document (home section 04, bookkeeping section 07). */
const STORIES: SampleStory[] = [
  story('home', 1, 'From Learning to Practical Projects', 'Story', picture('other-industries-3'), 'Sample text: two short lines about what the learner studied and what changed afterwards.'),
  story('home', 2, 'Building Skills for International Opportunities', 'Story', picture('creative-agencies-1'), 'Sample text: two short lines about what the learner studied and what changed afterwards.'),
  story('home', 3, 'Sample Story Title for the Third Video', 'Story', picture('law-firms-2'), 'Sample text: two short lines about what the learner studied and what changed afterwards.'),
  story('home', 4, 'Sample Story Title for the Fourth Video', 'Story', picture('creative-agencies-3'), 'Sample text: two short lines about what the learner studied and what changed afterwards.'),
  story('home', 5, 'Sample Story Shown After See More', 'Story', picture('ecommerce-3'), 'Sample text: this card appears when a visitor presses See More.'),
  story('bookkeeping', 1, 'How to Understand Your Business Financial Position', 'BUSINESS FINANCE', picture('other-industries-2')),
  story('bookkeeping', 2, 'How to Manage Cash Flow and Control Business Expenses', 'FINANCIAL MANAGEMENT', picture('ecommerce-hero')),
  story('bookkeeping', 3, 'How to Prepare a Business Budget and Track Actual Performance', 'BUSINESS PLANNING', picture('real-estate-3')),
  story('bookkeeping', 4, 'How to Improve Profitability Through Better Cost Management', 'BUSINESS GROWTH', picture('creative-agencies-2')),
  story('bookkeeping', 5, 'Sample Video Shown After See More', 'BUSINESS FINANCE', picture('other-industries-1')),
];

export async function sampleStories(page: 'home' | 'bookkeeping'): Promise<SampleStory[]> {
  return (await samplesOn()) ? STORIES.filter((item) => item.page === page) : [];
}

const ARTICLES = ([
  ['Sample Article: Reading a Monthly Report', 'Accounting', 'other-industries-2'],
  ['Sample Article: Planning Your Study Week', 'Learning', 'other-industries-3'],
  ['Sample Article: Tools for Working Online', 'Digital Skills', 'creative-agencies-2'],
  ['Sample Article: Preparing for an Interview', 'Career', 'law-firms-2'],
  ['Sample Article: Keeping Receipts in Order', 'Bookkeeping', 'real-estate-3'],
  ['Sample Article: Working Well in a Team', 'Career', 'creative-agencies-1'],
  ['Sample Article: Costs of an Online Shop', 'Business', 'ecommerce-1'],
  ['Sample Article: Pricing a Small Service', 'Business', 'other-industries-1'],
] as const).map(([title, category, image], index): BlogArticle => ({
  id: `sample-article-${index + 1}`, slug: '', title, category, coverImage: picture(image),
  excerpt: 'Sample text: one or two lines that tell a visitor what the article is about.',
  content: '', author: { name: '', avatar: '', role: '' }, tags: [], readTime: '', isFeatured: false, publishedAt: '',
}));

/** Fills the article grid up to `total` cards. Sample articles have no slug: their cards do not open a page. */
export async function withSampleArticles(articles: BlogArticle[], total: number): Promise<BlogArticle[]> {
  if (articles.length >= total || !(await samplesOn())) return articles;
  return [...articles, ...ARTICLES.slice(0, total - articles.length)];
}

export async function sampleReviews(page: ReviewPage) {
  if (page === 'course' || !(await samplesOn())) return [];
  const client = page === 'bookkeeping';
  return [1, 2, 3, 4].map((number) => ({
    id: `sample-review-${number}`,
    title: '',
    name: client ? `Client Name ${number}` : `Learner Name ${number}`,
    role: client ? 'Business / Industry' : 'Student • Institution',
    text: client
      ? 'Sample text: a real client review goes here. This card shows how two or three sentences about the bookkeeping support will look.'
      : 'Sample text: a real student review goes here. This card shows how two or three sentences about the course will look.',
    rating: 5,
    sample: true,
  }));
}

export async function sampleProgrammes() {
  if (!(await samplesOn())) return [];
  const day = (after: number) => new Date(Date.now() + after * 86_400_000).toISOString();
  return [
    { id: 'sample-programme-1', title: 'Digital Marketing Masterclass', description: 'Special Training Program · Professional Development', event_date: day(14), event_time: '10:00 AM', duration: '2 hours', format: 'Live Online', venue: 'Platform / Venue', status: 'Upcoming', image_url: picture('creative-agencies-3'), registration_url: null, sample: true },
    { id: 'sample-programme-2', title: 'Course Orientation Session', description: 'Orientation · Meet the mentors and see how the course works', event_date: day(21), event_time: '7:00 PM', duration: '1 hour', format: 'Live Online', venue: 'Platform / Venue', status: 'Upcoming', image_url: picture('other-industries-hero'), registration_url: null, sample: true },
  ];
}
