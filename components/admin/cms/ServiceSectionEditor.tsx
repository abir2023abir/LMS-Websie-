'use client';

import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { CountedField, PlainField, UploadButton, fieldClass, labelClass, saveCms } from './CmsFields';
import { fitPicture } from '@/lib/picture-client';
import {
  SERVICE_DESCRIPTION_MAX, SERVICE_DESCRIPTION_MIN, SERVICE_TILES_MAX, SERVICE_TILE_ICONS, SERVICE_TITLE_MAX, SERVICE_TITLE_MIN,
  defaultServiceSection, serviceSectionProblem, type ServiceSectionContent, type ServiceTileIcon,
} from '@/lib/service-section';

/** The Services part of the home page: title, description, picture, button and the service tiles. */
export default function ServiceSectionEditor() {
  const [section, setSection] = useState<ServiceSectionContent | null>(null);
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/cms/service-section', { cache: 'no-store' }).then(async (response) => {
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.content) throw new Error(result?.error || 'Could not load the section');
      setSection(result.content);
    }).catch((problem: Error) => setError(problem.message));
  }, []);

  if (error) return <p role="alert" className="py-12 text-center text-sm text-red-600">{error}. Reload the page to try again.</p>;
  if (!section) return <p className="py-12 text-center text-sm text-slate-500">Loading…</p>;

  const change = (patch: Partial<ServiceSectionContent>) => { setSection((current) => (current ? { ...current, ...patch } : current)); setDirty(true); };
  const changeTile = (index: number, patch: Partial<ServiceSectionContent['tiles'][number]>) => change({ tiles: section.tiles.map((tile, i) => (i === index ? { ...tile, ...patch } : tile)) });
  const moveTile = (index: number, by: -1 | 1) => {
    const tiles = [...section.tiles];
    [tiles[index], tiles[index + by]] = [tiles[index + by], tiles[index]];
    change({ tiles });
  };
  const save = async () => {
    const problem = serviceSectionProblem(section);
    if (problem) { toast.error(problem); return; }
    setSaving(true);
    try {
      setSection(await saveCms<ServiceSectionContent>('/api/admin/cms/service-section', section));
      setDirty(false);
      toast.success('Services section saved.');
    } catch (problemSaving) {
      toast.error(problemSaving instanceof Error ? problemSaving.message : 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <CountedField title="Title" value={section.title} onChange={(title) => change({ title })} min={SERVICE_TITLE_MIN} max={SERVICE_TITLE_MAX} />
      <CountedField title="Description" value={section.description} onChange={(description) => change({ description })} min={SERVICE_DESCRIPTION_MIN} max={SERVICE_DESCRIPTION_MAX} area={4} />
      <div>
        <p className={labelClass}>Picture</p>
        <div className="flex flex-wrap items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={section.imageUrl} alt="Picture of the Services section" className="aspect-[4/3] w-44 rounded-lg border border-slate-200 object-cover" />
          <UploadButton onFile={async (file) => { change({ imageUrl: await fitPicture(file, 1400, 1400) }); }}>Upload picture</UploadButton>
          <button type="button" onClick={() => change({ imageUrl: defaultServiceSection.imageUrl })} className="min-h-10 text-xs font-bold text-slate-600 underline">Use the built-in picture</button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <CountedField title="Button" value={section.buttonText} onChange={(buttonText) => change({ buttonText })} max={30} hint="Empty hides it." />
        <PlainField title="Button opens" value={section.buttonLink} onChange={(buttonLink) => change({ buttonLink })} placeholder="/bookkeeping" />
      </div>
      <fieldset className="space-y-3">
        <legend className={labelClass}>Services</legend>
        {section.tiles.map((tile, index) => (
          <div key={index} className="grid items-center gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_9rem_1fr_auto]">
            <input aria-label={`Service ${index + 1} name`} className={fieldClass} value={tile.name} maxLength={40} placeholder="Name" onChange={(event) => changeTile(index, { name: event.target.value })} />
            <select aria-label={`Service ${index + 1} icon`} className={fieldClass} value={tile.icon} onChange={(event) => changeTile(index, { icon: event.target.value as ServiceTileIcon })}>
              {Object.entries(SERVICE_TILE_ICONS).map(([icon, name]) => <option key={icon} value={icon}>{name}</option>)}
            </select>
            <input aria-label={`Service ${index + 1} link`} className={fieldClass} value={tile.link} maxLength={500} placeholder="/bookkeeping" onChange={(event) => changeTile(index, { link: event.target.value })} />
            <div className="flex">
              <button type="button" aria-label={`Move ${tile.name || 'service'} up`} disabled={index === 0} onClick={() => moveTile(index, -1)} className="flex h-10 w-9 items-center justify-center rounded hover:bg-slate-100 disabled:opacity-30"><ArrowUp size={16} /></button>
              <button type="button" aria-label={`Move ${tile.name || 'service'} down`} disabled={index === section.tiles.length - 1} onClick={() => moveTile(index, 1)} className="flex h-10 w-9 items-center justify-center rounded hover:bg-slate-100 disabled:opacity-30"><ArrowDown size={16} /></button>
              <button type="button" aria-label={`Remove ${tile.name || 'service'}`} onClick={() => change({ tiles: section.tiles.filter((_, i) => i !== index) })} className="flex h-10 w-9 items-center justify-center rounded text-red-600 hover:bg-red-50"><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
        {section.tiles.length < SERVICE_TILES_MAX && <button type="button" onClick={() => change({ tiles: [...section.tiles, { name: '', icon: 'book', link: '/bookkeeping' }] })} className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-slate-100 px-3 text-sm font-semibold"><Plus size={16} /> Add service</button>}
      </fieldset>
      <CountedField title="Line under the services" value={section.closing} onChange={(closing) => change({ closing })} max={200} area={2} hint="Empty hides it." />
      <div className="flex flex-wrap items-center justify-end gap-3">
        {dirty && <p role="status" className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-800">Not saved yet</p>}
        <button type="button" onClick={save} disabled={saving} className="inline-flex min-h-11 items-center rounded-lg bg-[#111827] px-6 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50">{saving ? 'Saving…' : 'Save services section'}</button>
      </div>
    </div>
  );
}
