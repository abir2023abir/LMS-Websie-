import Link from 'next/link';
import FadeOnView from '@/components/ui/FadeOnView';
import FadeRotator from '@/components/ui/FadeRotator';
import SampleBadge from '@/components/ui/SampleBadge';
import { getHomepageBlogArticles, type BlogArticle } from '@/lib/cms-db';
import { withSampleArticles } from '@/lib/sample-content';

/** The newest articles are kept in the section; older ones make room for them. */
const MOST = 20;
/** Two full rows on a wide screen, so the fade can be seen during review. */
const FILL_TO = 10;

const cardClass = 'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_16px_36px_-24px_rgba(17,24,39,0.35)]';

function Card({ article }: { article: BlogArticle }) {
  const body = (
    <>
      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-[#111827] px-2 text-center">
        {article.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={article.coverImage} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <span className="font-display text-sm font-extrabold leading-snug text-[#FACC15]">{article.category || article.title}</span>
        )}
        {!article.slug && <SampleBadge className="absolute left-2 top-2" />}
      </div>
      <div className="flex flex-1 flex-col gap-1 border-t border-slate-200 p-2.5 sm:p-3.5">
        {article.category && <p className="text-[10px] font-bold uppercase tracking-wide text-[#A16207]">{article.category}</p>}
        <h3 className="line-clamp-3 font-display text-[13px] font-extrabold leading-snug group-hover:text-[#A16207] sm:text-sm">{article.title}</h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 sm:line-clamp-3">{article.excerpt}</p>
      </div>
    </>
  );
  // A sample article has no page of its own.
  if (!article.slug) return <article className={cardClass}>{body}</article>;
  return <Link href={`/latest/${article.slug}`} className={`${cardClass} transition hover:-translate-y-1 hover:border-[#FACC15]`}>{body}</Link>;
}

/**
 * "Latest from LMS" on the home and bookkeeping pages: articles written in Admin → Blog.
 * Two a row on phones, four on computers and five on wide screens; the groups fade by themselves.
 */
export default async function LatestFromLms() {
  const newest = (await getHomepageBlogArticles())
    .sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')))
    .slice(0, MOST);
  const articles = await withSampleArticles(newest, FILL_TO);
  return (
    <section id="latest" className="bg-white py-10 text-[#111827] sm:py-20">
      <FadeOnView className="mx-auto max-w-7xl space-y-5 px-4 sm:space-y-9 sm:px-6 lg:px-8">
        <div className="space-y-2 sm:space-y-3">
          <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-4xl">Latest from LMS</h2>
          <p className="max-w-2xl text-sm text-slate-600 sm:text-base">AI, technology, career ও learning বিষয়ে নিয়মিত নতুন content!</p>
        </div>
        <FadeRotator
          label="Latest from LMS"
          perView={{ base: 4, lg: 4, xl: 5 }}
          className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5"
          items={articles.map((article, index) => ({ key: article.id || article.slug || String(index), node: <Card article={article} /> }))}
        />
      </FadeOnView>
    </section>
  );
}
