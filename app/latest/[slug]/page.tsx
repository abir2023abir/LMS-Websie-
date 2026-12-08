import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import { getBlogArticleBySlug } from '@/lib/cms-db';
import { safeArticleHtml } from '@/lib/blog-html';
import { getBookkeepingContent } from '@/lib/bookkeeping-content';
import { activeServices } from '@/lib/bookkeeping-types';

export const dynamic = 'force-dynamic';

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const article = await getBlogArticleBySlug(params.slug);
  return article ? { title: `${article.title} | Career Bridge.Studio`, description: article.excerpt } : { title: 'Article not found' };
}

export default async function LatestArticlePage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const article = await getBlogArticleBySlug(params.slug);
  if (!article) notFound();
  const service = article.serviceSlug
    ? activeServices(await getBookkeepingContent()).find((item) => item.slug === article.serviceSlug)
    : undefined;

  const published = article.publishedAt ? new Date(article.publishedAt) : null;
  const byline = [
    article.author?.name,
    published && Number.isFinite(published.getTime()) ? published.toLocaleDateString('en-BD', { day: 'numeric', month: 'long', year: 'numeric' }) : '',
    article.readTime,
  ].filter(Boolean).join(' · ');

  return (
    <main className="min-h-screen bg-white font-sans text-[#111827] antialiased">
      <Navbar />
      <article className="mx-auto max-w-3xl space-y-6 px-4 pb-16 pt-32 sm:px-6 sm:pt-36">
        <Link href="/#latest" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#A16207] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Latest from LMS
        </Link>
        <header className="space-y-3">
          {article.category && <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A16207]">{article.category}</p>}
          <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{article.title}</h1>
          {byline && <p className="text-sm text-slate-500">{byline}</p>}
        </header>
        {article.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={article.coverImage} alt="" className="aspect-[16/9] w-full rounded-3xl border border-slate-200 object-cover" />
        )}
        {article.excerpt && <p className="text-base font-medium leading-relaxed text-slate-700 sm:text-lg">{article.excerpt}</p>}
        {String(article.content || '').trimStart().startsWith('<') ? (
          <div
            className="space-y-4 break-words text-base leading-relaxed text-slate-700 [&_a]:font-bold [&_a]:text-[#A16207] [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-[#FACC15] [&_blockquote]:pl-4 [&_h1]:text-2xl [&_h1]:font-extrabold [&_h2]:text-xl [&_h2]:font-extrabold [&_h3]:text-lg [&_h3]:font-bold [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_ul]:list-disc [&_ul]:pl-5"
            dangerouslySetInnerHTML={{ __html: safeArticleHtml(article.content) }}
          />
        ) : (
          <div className="space-y-4 text-base leading-relaxed text-slate-700">
            {String(article.content || '').split(/\n{2,}/).map((paragraph, index) => (
              <p key={index} className="whitespace-pre-line">{paragraph}</p>
            ))}
          </div>
        )}
        {service && (
          <aside className="rounded-3xl border border-[#D4AF37] bg-[#f5f7fa] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A16207]">Related Service</p>
            <Link href={`/services/${service.slug}`} className="mt-1 inline-flex min-h-11 items-center font-display text-lg font-extrabold hover:underline">{service.name}</Link>
            <p className="text-sm text-slate-600">{service.shortDescription}</p>
          </aside>
        )}
      </article>
      <Footer />
    </main>
  );
}
