'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Trash2, Pencil, Star } from 'lucide-react';
import RichTextEditor from '../RichTextEditor';
import type { BlogArticle } from '@/lib/cms-db';
import { BLOG_DESCRIPTION_MAX, BLOG_TITLE_MAX, BLOG_TITLE_MIN, blogLengthError } from '@/lib/blog-limits';
import { SERVICE_CATEGORIES } from '@/lib/bookkeeping-types';
import { shrinkImage } from '@/lib/course-edits-client';

const emptyForm = {
  slug: '',
  title: '',
  excerpt: '',
  content: '',
  coverImage: '',
  category: SERVICE_CATEGORIES[0],
  serviceSlug: '',
  authorName: '',
  authorAvatar: '',
  authorRole: '',
  tags: '',
  readTime: '5 min read',
  isFeatured: false,
};

type ServiceOption = { slug: string; name: string; category: string };

/** A link-safe address from the title; falls back for titles with no Latin letters. */
const slugFrom = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || `article-${Date.now()}`;

export default function BlogEditor() {
  const [loading, setLoading] = useState(true);
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<BlogArticle | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchArticles();
    fetch('/api/admin/cms/bookkeeping', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setServices(data?.content?.services ?? []))
      .catch(() => toast.error('Could not load the services list'));
  }, []);

  const closeForm = () => {
    setIsModalOpen(false);
    setEditingArticle(null);
    setFormData(emptyForm);
  };

  const fetchArticles = async () => {
    try {
      const res = await fetch('/api/admin/cms/blog');
      const data = await res.json();
      if (data.articles) {
        setArticles(data.articles);
      }
    } catch (error) {
      console.error('Error fetching blog articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    const problem = blogLengthError(formData.title, formData.excerpt);
    if (problem) {
      toast.error(problem);
      return;
    }
    setSaving(true);
    try {
      const articleData = {
        slug: formData.slug.trim() || slugFrom(formData.title),
        title: formData.title.trim(),
        excerpt: formData.excerpt.trim(),
        content: formData.content,
        coverImage: formData.coverImage,
        category: formData.category,
        serviceSlug: formData.serviceSlug,
        author: {
          name: formData.authorName,
          avatar: formData.authorAvatar,
          role: formData.authorRole,
        },
        tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean),
        readTime: formData.readTime,
        isFeatured: formData.isFeatured,
        publishedAt: editingArticle?.publishedAt || new Date().toISOString(),
      };
      const res = await fetch('/api/admin/cms/blog', {
        method: editingArticle?.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingArticle?.id ? { id: editingArticle.id, ...articleData } : articleData),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        toast.error(data?.error || 'Failed to save article');
        return;
      }
      toast.success(editingArticle ? 'Article updated successfully!' : 'Article created successfully!');
      closeForm();
      fetchArticles();
    } catch (error) {
      console.error('Error saving article:', error);
      toast.error('Failed to save article');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this article?')) return;
    try {
      await fetch(`/api/admin/cms/blog?id=${id}`, {
        method: 'DELETE',
      });
      toast.success('Article deleted successfully!');
      fetchArticles();
    } catch (error) {
      console.error('Error deleting article:', error);
      toast.error('Failed to delete article');
    }
  };

  const handleEdit = (article: BlogArticle) => {
    setEditingArticle(article);
    setFormData({
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      content: article.content,
      coverImage: article.coverImage,
      category: article.category,
      serviceSlug: article.serviceSlug || '',
      authorName: article.author.name,
      authorAvatar: article.author.avatar,
      authorRole: article.author.role,
      tags: article.tags.join(', '),
      readTime: article.readTime,
      isFeatured: article.isFeatured,
    });
    setIsModalOpen(true);
    window.scrollTo(0, 0);
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">Loading…</div>;
  }

  if (isModalOpen) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={closeForm} className="flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 px-3 text-sm font-bold text-slate-700 hover:bg-slate-50">
            <ArrowLeft className="h-4 w-4" />
            All articles
          </button>
          <h3 className="font-display text-lg font-extrabold text-slate-900">{editingArticle ? 'Edit Article' : 'Add New Article'}</h3>
        </div>
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase">Slug</label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
              >
                {[...new Set([...SERVICE_CATEGORIES, ...services.map((item) => item.category), formData.category])].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase">Related Service</label>
            <select
              value={formData.serviceSlug}
              onChange={(e) => {
                const service = services.find((item) => item.slug === e.target.value);
                setFormData({ ...formData, serviceSlug: e.target.value, category: service?.category || formData.category });
              }}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            >
              <option value="">No related service</option>
              {services.map((service) => (
                <option key={service.slug} value={service.slug}>
                  {service.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase">Title</label>
            <input
              type="text"
              value={formData.title}
              maxLength={BLOG_TITLE_MAX}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            />
            <p className={`text-xs ${formData.title.trim().length < BLOG_TITLE_MIN ? 'text-red-600' : 'text-slate-500'}`}>
              {formData.title.length}/{BLOG_TITLE_MAX} characters (at least {BLOG_TITLE_MIN})
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase">Description</label>
            <textarea
              value={formData.excerpt}
              maxLength={BLOG_DESCRIPTION_MAX}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15] resize-none"
            />
            <p className={`text-xs ${formData.excerpt.length > BLOG_DESCRIPTION_MAX ? 'text-red-600' : 'text-slate-500'}`}>
              {formData.excerpt.length}/{BLOG_DESCRIPTION_MAX} characters
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase">Content</label>
            <RichTextEditor
              content={formData.content}
              onChange={(content) => setFormData({ ...formData, content })}
              placeholder="Enter article content…"
              minHeight="200px"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase">Cover picture</label>
            <p className="text-xs text-slate-500">Shown on the home page card and at the top of the article. Upload a picture from this device, or paste a web address.</p>
            <div className="flex flex-wrap items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="relative aspect-[16/9] w-48 overflow-hidden rounded-xl bg-[#111827]">
                {formData.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={formData.coverImage} alt="Cover preview" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center px-2 text-center text-xs font-bold text-[#FACC15]">No picture yet</span>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = '';
                    if (!file) return;
                    try {
                      let photo = '';
                      for (const [side, quality] of [[1000, 0.8], [900, 0.65], [800, 0.55], [640, 0.45]] as const) {
                        photo = await shrinkImage(file, side, { quality });
                        if (photo.length <= 250000) break;
                      }
                      if (photo.length > 250000) {
                        toast.error('That picture is still too large. Try a smaller one.');
                        return;
                      }
                      setFormData({ ...formData, coverImage: photo });
                      toast.success('Picture ready. Press Save to publish it.');
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : 'Could not read that picture.');
                    }
                  }}
                  className="block text-sm"
                />
                <input
                  type="text"
                  placeholder="or paste a picture address (https://…)"
                  value={formData.coverImage.startsWith('data:') ? '' : formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
                />
                {formData.coverImage && (
                  <button type="button" onClick={() => setFormData({ ...formData, coverImage: '' })} className="min-h-10 text-xs font-bold text-slate-600 underline md:min-h-0">
                    Remove picture
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase">Author Name</label>
              <input
                type="text"
                value={formData.authorName}
                onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase">Author Role</label>
              <input
                type="text"
                value={formData.authorRole}
                onChange={(e) => setFormData({ ...formData, authorRole: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase">Read Time</label>
              <input
                type="text"
                value={formData.readTime}
                onChange={(e) => setFormData({ ...formData, readTime: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase">Author Avatar URL</label>
            <input
              type="text"
              value={formData.authorAvatar}
              onChange={(e) => setFormData({ ...formData, authorAvatar: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-500 uppercase">Tags (comma-separated)</label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="featured"
              checked={formData.isFeatured}
              onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-[#FACC15] focus:ring-[#FACC15]"
            />
            <label htmlFor="featured" className="text-sm font-medium text-slate-700">
              Featured Article
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={closeForm}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-[#111827] text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 text-sm text-slate-600">{articles.length ? `${articles.length} article${articles.length === 1 ? '' : 's'}.` : 'No articles yet.'} The blog page stays hidden on the site for now.</p>
        <button
          onClick={() => {
            setEditingArticle(null);
            setFormData(emptyForm);
            setIsModalOpen(true);
            window.scrollTo(0, 0);
          }}
          className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#111827] px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
        >
          <Plus className="w-4 h-4" />
          Add Article
        </button>
      </div>

      {articles.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500">Write your first article about bookkeeping, business finance or careers.</div>
      )}
      <div className="space-y-3">
        {articles.map((article) => (
          <div key={article.id} className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {article.isFeatured && <Star className="w-4 h-4 text-[#FACC15] fill-[#FACC15]" />}
                  <input
                    type="text"
                    value={article.title}
                    readOnly
                    className="min-w-0 flex-1 basis-40 px-3 py-1.5 border border-slate-200 rounded text-sm font-bold bg-slate-50"
                  />
                  <span className="px-2 py-1 bg-slate-100 rounded text-xs">{article.category}</span>
                </div>
                <textarea
                  value={article.excerpt}
                  readOnly
                  rows={2}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded text-xs bg-slate-50 resize-none"
                />
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{article.author.name}</span>
                  <span>•</span>
                  <span>{article.readTime}</span>
                  <span>•</span>
                  <span>{article.tags.join(', ')}</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => handleEdit(article)}
                  className="p-1 hover:bg-amber-50 rounded text-slate-500 hover:text-amber-600"
                  title="Edit"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(article.id!)}
                  className="p-1 hover:bg-red-50 rounded text-slate-400 hover:text-red-600"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
