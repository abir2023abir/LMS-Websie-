'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { CountedField, PlainField, UploadButton, fieldClass, labelClass, saveCms } from './CmsFields';
import { heroPicture, mergeOnYellow } from '@/lib/picture-client';
import {
  FIXED_HOME_BUTTONS, HERO_BADGE_MAX, HERO_BUTTON_MAX, HERO_DESCRIPTION_MAX, HERO_POINTS_MAX, HERO_POINT_MAX, HERO_TITLE_MAX,
  heroProblem, type HeroContent, type HeroPageInfo,
} from '@/lib/hero-types';

/** Every page's top section: text, buttons, links and the one picture behind them. */
export default function HeroesEditor() {
  const [pages, setPages] = useState<HeroPageInfo[]>([]);
  const [page, setPage] = useState('home');
  const [hero, setHero] = useState<HeroContent | null>(null);
  const [defaults, setDefaults] = useState<HeroContent | null>(null);
  const [points, setPoints] = useState('');
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async (url: string) => {
      const response = await fetch(url, { cache: 'no-store' });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result) throw new Error(result?.error || 'Could not load the hero sections');
      return result;
    };
    setHero(null);
    setError('');
    Promise.all([load('/api/admin/cms/heroes'), load(`/api/admin/cms/heroes?page=${page}`)])
      .then(([list, one]) => {
        if (!active) return;
        setPages(list.pages);
        setHero(one.content);
        setDefaults(one.defaults);
        setPoints(one.content.points.join('\n'));
        setDirty(false);
      })
      .catch((problem: Error) => { if (active) setError(problem.message); });
    return () => { active = false; };
  }, [page]);

  const info = pages.find((item) => item.id === page);
  const home = page === 'home';
  const change = (patch: Partial<HeroContent>) => { setHero((current) => (current ? { ...current, ...patch } : current)); setDirty(true); };
  const choosePage = (next: string) => {
    if (dirty && !window.confirm('This page has changes you have not saved. Leave without saving?')) return;
    setPage(next);
  };

  const save = async () => {
    if (!hero) return;
    const problem = heroProblem(hero);
    if (problem) { toast.error(problem); return; }
    setSaving(true);
    try {
      const saved = await saveCms<HeroContent>('/api/admin/cms/heroes', { page, content: hero });
      setHero(saved);
      setPoints(saved.points.join('\n'));
      setDirty(false);
      toast.success(`${info?.name || 'Page'} hero saved.`);
    } catch (problemSaving) {
      toast.error(problemSaving instanceof Error ? problemSaving.message : 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  const picker = (
    <label className="block max-w-md">
      <span className={labelClass}>Page</span>
      <select className={fieldClass} value={page} onChange={(event) => choosePage(event.target.value)}>
        {(['Main pages', 'Industry pages'] as const).map((group) => (
          <optgroup key={group} label={group}>
            {pages.filter((item) => item.group === group).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </optgroup>
        ))}
      </select>
    </label>
  );

  if (error) return <div className="space-y-4">{pages.length > 0 && picker}<p role="alert" className="py-8 text-center text-sm text-red-600">{error}. Reload the page to try again.</p></div>;
  if (!hero || !defaults) return <div className="space-y-4">{pages.length > 0 && picker}<p className="py-12 text-center text-sm text-slate-500">Loading…</p></div>;

  const light = hero.textTone === 'light';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1">{picker}</div>
        {info && <a href={info.path} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:border-slate-900">Open this page<ExternalLink size={15} /></a>}
      </div>

      {/* What the picture and text look like together. */}
      <div>
        <p className={labelClass}>Preview</p>
        <div className="flex flex-wrap items-start gap-4">
          <div className={`relative aspect-[2/1] w-full max-w-xl overflow-hidden rounded-xl border border-slate-200 ${light ? 'bg-[#111827] text-white' : 'bg-[#FACC15] text-[#111827]'}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover object-right" />
            <div className="absolute inset-y-0 left-0 flex w-[50%] flex-col justify-center gap-1.5 pl-5 sm:pl-7">
              <p className="break-words font-display text-sm font-extrabold leading-tight sm:text-xl">{hero.headline || 'Title'}</p>
              <p className="line-clamp-4 text-[9px] font-medium leading-snug opacity-85 sm:text-[11px]">{hero.description}</p>
            </div>
          </div>
          <div className={`relative aspect-[9/16] w-32 overflow-hidden rounded-xl border border-slate-200 ${light ? 'bg-[#111827] text-white' : 'bg-[#FACC15] text-[#111827]'}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.mobileImageUrl || hero.imageUrl} alt="" className="absolute inset-x-0 bottom-0 h-auto w-full" />
            <div className="absolute inset-x-0 top-0 space-y-1 p-2.5">
              <p className="break-words font-display text-[11px] font-extrabold leading-tight">{hero.headline || 'Title'}</p>
              <p className="line-clamp-4 text-[7px] font-medium leading-snug opacity-85">{hero.description}</p>
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-4 rounded-xl border border-slate-200 p-4 sm:p-5">
        <h4 className="font-semibold text-slate-900">Picture</h4>
        <p className="text-sm text-slate-600">The background and everything on it is one picture. Upload a finished picture, or upload a cut-out photo (PNG without background) and it is merged onto the yellow background for you.</p>
        {hero.oldCutout && <p className="rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-900">This page still shows a photo from the old editor on top of the background. Upload it once with “Cut-out photo” below, or choose the built-in picture, then save.</p>}
        <div className="flex flex-wrap gap-2">
          <UploadButton onFile={async (file) => {
            change({ imageUrl: await mergeOnYellow(file, 'computer', home), mobileImageUrl: await mergeOnYellow(file, 'phone', home), textTone: 'dark', oldCutout: undefined });
            toast.success('Merged for computers and phones. Check the preview, then save.');
          }}>Cut-out photo (both screens)</UploadButton>
          <UploadButton onFile={async (file) => { change({ imageUrl: await heroPicture(file, 'computer'), oldCutout: undefined }); }}>Finished picture, computers (1920 × 960)</UploadButton>
          <UploadButton onFile={async (file) => { change({ mobileImageUrl: await heroPicture(file, 'phone'), oldCutout: undefined }); }}>Finished picture, phones (900 × 1600)</UploadButton>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <button type="button" onClick={() => change({ imageUrl: defaults.imageUrl, mobileImageUrl: defaults.mobileImageUrl, textTone: defaults.textTone, oldCutout: undefined })} className="min-h-10 text-xs font-bold text-slate-600 underline">Use the built-in picture</button>
          {hero.mobileImageUrl && <button type="button" onClick={() => change({ mobileImageUrl: '' })} className="min-h-10 text-xs font-bold text-slate-600 underline">Phones: show the computer picture under the text</button>}
        </div>
        <fieldset>
          <legend className={labelClass}>Text colour</legend>
          <div className="flex gap-5">
            {(['dark', 'light'] as const).map((tone) => (
              <label key={tone} className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-slate-700"><input type="radio" name="hero-tone" checked={hero.textTone === tone} onChange={() => change({ textTone: tone })} className="h-4 w-4 accent-[#111827]" />{tone === 'dark' ? 'Dark, for a bright picture' : 'White, for a dark picture'}</label>
            ))}
          </div>
        </fieldset>
        <p className="text-xs text-slate-500">Text sits on the left half on computers and on the top part on phones, so keep those areas of the picture calm.</p>
      </section>

      <section className="space-y-4 rounded-xl border border-slate-200 p-4 sm:p-5">
        <h4 className="font-semibold text-slate-900">Text</h4>
        {!home && <CountedField title="Small line above the title" value={hero.badgeText} onChange={(badgeText) => change({ badgeText })} max={HERO_BADGE_MAX} hint="Empty hides it." />}
        <CountedField title="Title" value={hero.headline} onChange={(headline) => change({ headline })} min={1} max={HERO_TITLE_MAX} />
        <CountedField title="Description" value={hero.description} onChange={(description) => change({ description })} max={HERO_DESCRIPTION_MAX} area={3} />
        {!home && (
          <label className="block">
            <span className={labelClass}>Ticked lines (one per line, at most {HERO_POINTS_MAX})</span>
            <textarea className={fieldClass} rows={4} value={points} onChange={(event) => { setPoints(event.target.value); change({ points: event.target.value.split('\n').map((line) => line.trim()).filter(Boolean) }); }} />
            <span className="mt-1 block text-xs text-slate-500">At most {HERO_POINT_MAX} characters each. Empty hides the list.</span>
          </label>
        )}
      </section>

      <section className="space-y-4 rounded-xl border border-slate-200 p-4 sm:p-5">
        <h4 className="font-semibold text-slate-900">Buttons</h4>
        {home ? (
          <>
            <p className="text-sm text-slate-600">“{FIXED_HOME_BUTTONS.start}”, “{FIXED_HOME_BUTTONS.courses}” and “{FIXED_HOME_BUTTONS.bookkeeping}” are fixed: their names, size and places never change with the text.</p>
            <div className="grid gap-4 sm:grid-cols-3">
              <PlainField title={`${FIXED_HOME_BUTTONS.start} opens`} value={hero.badgeLink} onChange={(badgeLink) => change({ badgeLink })} placeholder="/courses" />
              <PlainField title={`${FIXED_HOME_BUTTONS.courses} opens`} value={hero.cta1Link} onChange={(cta1Link) => change({ cta1Link })} placeholder="#courses" />
              <PlainField title={`${FIXED_HOME_BUTTONS.bookkeeping} opens`} value="/bookkeeping" disabled />
            </div>
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <CountedField title="First button" value={hero.cta1Text} onChange={(cta1Text) => change({ cta1Text })} max={HERO_BUTTON_MAX} hint="Empty hides it." />
            <PlainField title="First button opens" value={hero.cta1Link} onChange={(cta1Link) => change({ cta1Link })} placeholder={info?.group === 'Industry pages' ? 'Empty: the consultation form' : '/contact'} />
            <CountedField title="Second button" value={hero.cta2Text} onChange={(cta2Text) => change({ cta2Text })} max={HERO_BUTTON_MAX} hint="Empty hides it." />
            <PlainField title="Second button opens" value={hero.cta2Link} onChange={(cta2Link) => change({ cta2Link })} placeholder="#pricing" />
          </div>
        )}
        <PlainField title="Small line under the buttons" value={hero.note} onChange={(note) => change({ note: note.slice(0, 160) })} hint="Empty hides it." />
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button type="button" onClick={() => { if (window.confirm('Put back the built-in text and picture for this page? Nothing changes on the site until you save.')) { change({ ...defaults, oldCutout: undefined }); setPoints(defaults.points.join('\n')); } }} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-600 hover:bg-slate-100"><RotateCcw size={15} /> Built-in version</button>
        {dirty && <p role="status" className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-800">Not saved yet</p>}
        <button type="button" onClick={save} disabled={saving} className="inline-flex min-h-11 items-center rounded-lg bg-[#111827] px-6 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50">{saving ? 'Saving…' : 'Save hero'}</button>
      </div>
    </div>
  );
}
