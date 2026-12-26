'use client';

import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react';
import { ExternalLink, Pencil, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import ServiceIconView from '@/components/bookkeeping/ServiceIconView';
import generalAssessment from '@/lib/bookkeeping/assessments/general';
import lawAssessment from '@/lib/bookkeeping/assessments/law-firm';
import salonAssessment from '@/lib/bookkeeping/assessments/salon';
import realEstateAssessment from '@/lib/bookkeeping/assessments/real-estate';
import {
  INDUSTRY_AVAILABILITY,
  PRICING_OPTIONS,
  SERVICE_CATEGORIES,
  SERVICE_ICONS,
  SERVICE_STATUSES,
  SERVICE_TYPES,
  THUMBNAIL_LIMIT,
  emptySeo,
  slugify,
  type BookkeepingContent,
  type EditableAssessment,
  type BookkeepingPlan,
  type BookkeepingService,
  type HourlyPlan,
  type ServiceIcon,
  type ServiceSeo,
} from '@/lib/bookkeeping-types';

// Bookkeeping page, services and prices. The service form follows the client PDF pages 70–72.

const fieldClass = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]';
const labelClass = 'mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500';
const boxClass = 'space-y-4 rounded-xl border border-slate-200 p-4 sm:p-5';
const choiceClass = 'inline-flex min-h-9 items-center gap-2 text-sm font-medium text-slate-700';
const ICON_NAMES: Record<ServiceIcon, string> = { chart: 'Bar chart', trend: 'Trend line', calculator: 'Calculator', person: 'Person', document: 'Document', wallet: 'Wallet' };
const STATUS_STYLE: Record<string, string> = { Active: 'bg-emerald-100 text-emerald-800', Draft: 'bg-amber-100 text-amber-800', Inactive: 'bg-slate-200 text-slate-700' };
const ASSESSMENT_NAMES = { general: 'General business', 'law-firm': 'Law firm', salon: 'Salon & beauty', 'real-estate': 'Real estate & construction' } as const;
const ASSESSMENT_DEFAULTS = { general: generalAssessment, 'law-firm': lawAssessment, salon: salonAssessment, 'real-estate': realEstateAssessment };
const defaultAssessment = (key: keyof typeof ASSESSMENT_NAMES): EditableAssessment => ASSESSMENT_DEFAULTS[key] as EditableAssessment;

function Text({ title, value, onChange, placeholder, area, wide, hint, ...rest }: { title: string; value: string; onChange: (value: string) => void; placeholder?: string; area?: number; wide?: boolean; hint?: string; maxLength?: number; onBlur?: () => void }) {
  return (
    <label className={wide ? 'sm:col-span-2' : undefined}>
      <span className={labelClass}>{title}</span>
      {area ? (
        <textarea className={fieldClass} rows={area} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} {...rest} />
      ) : (
        <input className={fieldClass} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} {...rest} />
      )}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

/** One item per line. Keeps what is being typed, blank lines included, and passes on the filled ones. */
function Lines({ title, value, onChange }: { title: string; value: string[]; onChange: (value: string[]) => void }) {
  const [raw, setRaw] = useState(value.join('\n'));
  return (
    <label className="sm:col-span-2">
      <span className={labelClass}>{title} (one per line)</span>
      <textarea className={fieldClass} rows={5} value={raw} onChange={(event) => { setRaw(event.target.value); onChange(event.target.value.split('\n').map((line) => line.trim()).filter(Boolean)); }} />
    </label>
  );
}

function Radios<T extends string>({ legend, name, options, value, onChange }: { legend: string; name: string; options: readonly T[]; value: T; onChange: (value: T) => void }) {
  return (
    <fieldset>
      <legend className={labelClass}>{legend}</legend>
      <div className="flex flex-wrap gap-x-5">
        {options.map((option) => (
          <label key={option} className={choiceClass}><input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} className="h-4 w-4 accent-[#111827]" />{option}</label>
        ))}
      </div>
    </fieldset>
  );
}

function Checks({ legend, options, selected, onChange, hint, children }: { legend: string; options: string[]; selected: string[]; onChange: (selected: string[]) => void; hint?: string; children?: ReactNode }) {
  return (
    <fieldset>
      <legend className={labelClass}>{legend}</legend>
      <div className="grid gap-x-4 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option} className={choiceClass}>
            <input type="checkbox" checked={selected.includes(option)} onChange={(event) => onChange(event.target.checked ? [...selected, option] : selected.filter((item) => item !== option))} className="h-4 w-4 shrink-0 accent-[#111827]" />
            {option}
          </label>
        ))}
      </div>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {children}
    </fieldset>
  );
}

/** A tab's name. Applied when the box is left, so a half-typed name never joins another tab. */
function TabName({ label, value, onRename }: { label: string; value: string; onRename: (name: string) => boolean }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <input
      aria-label={label}
      className={fieldClass}
      value={draft}
      maxLength={60}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => { if (!onRename(draft.trim())) setDraft(value); }}
      onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); event.currentTarget.blur(); } }}
    />
  );
}

/**
 * Shrinks a chosen picture and keeps it with the page content: a card-sized JPEG for a thumbnail,
 * a small PNG (see-through parts kept) for an icon.
 */
async function pictureFrom(file: File, kind: 'thumbnail' | 'icon') {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, kind === 'icon' ? 128 / Math.max(picture.width, picture.height) : 800 / picture.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot prepare the picture.');
  if (kind === 'icon') {
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/png');
    if (data.length <= THUMBNAIL_LIMIT) return data;
    throw new Error('This icon is too detailed. Choose a simpler one.');
  }
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.82, 0.68, 0.5]) {
    const data = canvas.toDataURL('image/jpeg', quality);
    if (data.length <= THUMBNAIL_LIMIT) return data;
  }
  throw new Error('This picture is too detailed. Choose a simpler or smaller one.');
}

function ServiceForm({ service, isNew, content, onChange, onAddIndustry, onRemoveIndustry }: {
  service: BookkeepingService;
  isNew: boolean;
  content: BookkeepingContent;
  onChange: (patch: Partial<BookkeepingService>) => void;
  onAddIndustry: (name: string) => void;
  onRemoveIndustry: (name: string) => void;
}) {
  const [industry, setIndustry] = useState('');
  const seo = (patch: Partial<ServiceSeo>) => onChange({ seo: { ...service.seo, ...patch } });
  const rename = (name: string) => {
    // A new service's address follows its name until someone writes their own. A saved one keeps
    // its address, so links to it stay good.
    const follows = isNew && (!service.slug || service.slug === slugify(service.name));
    onChange(follows ? { name, slug: slugify(name) } : { name });
  };
  const upload = (kind: 'thumbnail' | 'icon') => async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const data = await pictureFrom(file, kind);
      onChange(kind === 'icon' ? { iconImage: data } : { thumbnail: data });
    } catch (problem) {
      toast.error(problem instanceof Error && problem.name === 'Error' ? problem.message : 'Choose a JPG, PNG or WebP picture.');
    }
  };
  const addIndustry = () => {
    const name = industry.trim();
    if (!name) return;
    onAddIndustry(name);
    setIndustry('');
  };

  return (
    <div className="space-y-5 border-t border-slate-200 pt-4">
      <section className="grid gap-4 sm:grid-cols-2">
        <h6 className="text-sm font-bold text-slate-900 sm:col-span-2">01. Basic Service Information</h6>
        <Text title="Service Name" value={service.name} onChange={rename} placeholder="Enter Service Name" maxLength={120} />
        <Text title="Service Code" value={service.code} onChange={(code) => onChange({ code })} placeholder="CB-BOOK-001" maxLength={40} />
        <Text title="Service Slug" value={service.slug} onChange={(slug) => onChange({ slug: slug.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} onBlur={() => onChange({ slug: slugify(service.slug) || slugify(service.name) })} placeholder="dedicated-bookkeeping-support" maxLength={80} />
        <label><span className={labelClass}>Service Category</span><select className={fieldClass} value={service.category} onChange={(event) => onChange({ category: event.target.value })}>{SERVICE_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label><span className={labelClass}>Service Type</span><select className={fieldClass} value={service.type} onChange={(event) => onChange({ type: event.target.value })}>{SERVICE_TYPES.map((item) => <option key={item}>{item}</option>)}</select></label>
        <Text title="Card Heading" value={service.cardHeading} onChange={(cardHeading) => onChange({ cardHeading })} hint="Top of the card. Empty shows the category." maxLength={120} />
        <Text title="Card Label" value={service.badge} onChange={(badge) => onChange({ badge })} hint="Small label on the card. Empty shows the category." maxLength={120} />
        <Text title="Short Description" value={service.shortDescription} onChange={(shortDescription) => onChange({ shortDescription })} placeholder="Enter Short Description" area={2} wide maxLength={400} />
        <Text title="Full Description" value={service.fullDescription} onChange={(fullDescription) => onChange({ fullDescription })} placeholder="Enter Complete Service Description" area={5} wide maxLength={5000} />
        <Lines key={service.id} title="Features" value={service.features} onChange={(features) => onChange({ features })} />
        <fieldset className="sm:col-span-2">
          <legend className={labelClass}>Service Icon</legend>
          <div className="flex flex-wrap gap-2">
            {SERVICE_ICONS.map((icon) => (
              <label key={icon} className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm ${!service.iconImage && service.icon === icon ? 'border-[#111827] bg-[#FEF9C3]' : 'border-slate-300'}`}>
                <input type="radio" name={`icon-${service.id}`} checked={!service.iconImage && service.icon === icon} onChange={() => onChange({ icon, iconImage: '' })} className="sr-only" />
                <ServiceIconView icon={icon} className="h-4 w-4" />{ICON_NAMES[icon]}
              </label>
            ))}
            <label className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm focus-within:ring-2 focus-within:ring-[#FACC15] ${service.iconImage ? 'border-[#111827] bg-[#FEF9C3]' : 'border-dashed border-slate-300'}`}>
              {service.iconImage ? <ServiceIconView icon={service.icon} image={service.iconImage} className="h-5 w-5" /> : <Upload size={16} />}
              Upload Icon
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload('icon')} className="sr-only" />
            </label>
          </div>
        </fieldset>
        <div className="sm:col-span-2">
          <p className={labelClass}>Service Thumbnail</p>
          <div className="flex flex-wrap items-center gap-3">
            {service.thumbnail && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={service.thumbnail} alt="Service thumbnail preview" className="aspect-video w-40 rounded-lg border border-slate-200 object-cover" />
            )}
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-slate-100 px-3 text-sm font-semibold focus-within:ring-2 focus-within:ring-[#FACC15]"><Upload size={16} /> Upload Image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload('thumbnail')} className="sr-only" /></label>
            {service.thumbnail && <button type="button" onClick={() => onChange({ thumbnail: '' })} className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm text-red-600"><X size={15} /> Remove image</button>}
          </div>
          <span className="mt-1 block text-xs text-slate-500">Without a picture, the card shows the icon.</span>
        </div>
        <Radios legend="Service Status" name={`status-${service.id}`} options={SERVICE_STATUSES} value={service.status} onChange={(status) => onChange({ status })} />
        <label><span className={labelClass}>Display Order</span><input type="number" min="0" className={fieldClass} value={service.order} onChange={(event) => onChange({ order: Number(event.target.value) })} /></label>
        <div className="sm:col-span-2">
          <Checks legend="Home Page Tabs" options={content.tabs} selected={service.tabs} onChange={(tabs) => onChange({ tabs })} hint="The service is listed under the tabs you tick." />
        </div>
      </section>

      <section className="space-y-4 border-t border-slate-200 pt-4">
        <h6 className="text-sm font-bold text-slate-900">02. Industry Availability and Plans</h6>
        <Checks legend="Industry Availability" options={[...INDUSTRY_AVAILABILITY, ...content.extraIndustries]} selected={service.industries} onChange={(industries) => onChange({ industries })} hint="“Other Industries” is always offered to visitors. An industry you add yourself opens the Other Industries page.">
          <div className="mt-2 flex flex-wrap gap-2">
            <input aria-label="New industry name" className={`${fieldClass} max-w-xs`} value={industry} maxLength={80} onChange={(event) => setIndustry(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addIndustry(); } }} placeholder="New industry name" />
            <button type="button" onClick={addIndustry} className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-slate-100 px-3 text-sm font-semibold"><Plus size={16} /> Add New Industry</button>
          </div>
          {content.extraIndustries.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2">
              {content.extraIndustries.map((name) => (
                <li key={name}><button type="button" onClick={() => onRemoveIndustry(name)} className="inline-flex min-h-9 items-center gap-1 rounded-full border border-slate-300 px-3 text-xs text-slate-600">Remove {name}<X size={13} /></button></li>
              ))}
            </ul>
          )}
        </Checks>
        <Checks legend="Selected Plan" options={PRICING_OPTIONS} selected={service.plans} onChange={(plans) => onChange({ plans })} />
      </section>

      <section className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
        <h6 className="text-sm font-bold text-slate-900 sm:col-span-2">07. SEO & URL Configuration</h6>
        <label className="sm:col-span-2"><span className={labelClass}>Service URL</span><input readOnly className={`${fieldClass} bg-slate-50 text-slate-600`} value={`/services/${service.slug || slugify(service.name)}`} /></label>
        <Text title="SEO Title" value={service.seo.title} onChange={(title) => seo({ title })} placeholder="Enter SEO Title" wide maxLength={160} />
        <Text title="Meta Description" value={service.seo.description} onChange={(description) => seo({ description })} placeholder="Enter Meta Description" area={2} wide maxLength={320} />
        <Text title="Focus Keywords" value={service.seo.keywords} onChange={(keywords) => seo({ keywords })} placeholder="Enter Keywords" wide maxLength={320} />
        <Text title="Canonical URL" value={service.seo.canonical} onChange={(canonical) => seo({ canonical })} placeholder="Enter URL" hint="Starts with https:// or /. Empty uses the service URL." wide maxLength={500} />
        <Radios legend="Search Engine Visibility" name={`index-${service.id}`} options={['Index', 'No Index'] as const} value={service.seo.index ? 'Index' : 'No Index'} onChange={(value) => seo({ index: value === 'Index' })} />
        <Radios legend="Industry SEO Overrides" name={`overrides-${service.id}`} options={['Enable', 'Disable'] as const} value={service.seo.industryOverrides ? 'Enable' : 'Disable'} onChange={(value) => seo({ industryOverrides: value === 'Enable' })} />
      </section>
    </div>
  );
}

const inOrder = (content: BookkeepingContent) => ({ ...content, services: [...content.services].sort((a, b) => a.order - b.order) });

/** What stops the page from being saved, in words an admin can act on. */
function problemWith(content: BookkeepingContent) {
  const tabs = content.tabs.map((tab) => tab.trim());
  if (tabs.some((tab) => !tab) || new Set(tabs).size !== tabs.length) return 'Every service tab needs its own name.';
  const slugs = new Set<string>();
  for (const service of content.services) {
    if (!service.name.trim()) return 'Every service needs a name.';
    const slug = slugify(service.slug) || slugify(service.name);
    if (!slug) return `“${service.name}” needs a slug made of English letters or numbers.`;
    if (slug === 'apply') return 'The slug “apply” is reserved. Choose another one.';
    if (slugs.has(slug)) return `Two services use the slug “${slug}”. Each needs its own.`;
    slugs.add(slug);
    if (service.status !== 'Active') continue;
    if (!service.shortDescription.trim()) return `Add a short description to “${service.name}” before making it Active.`;
    if (content.tabs.length && !service.tabs.some((tab) => content.tabs.includes(tab))) return `Tick at least one home page tab for “${service.name}”.`;
    if (!service.plans.length) return `Select at least one plan for “${service.name}”.`;
  }
  return '';
}

export default function BookkeepingPageEditor() {
  const [content, setContent] = useState<BookkeepingContent | null>(null);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [open, setOpen] = useState('');
  // Remounts the text boxes that keep their own typing after a save tidies the content.
  const [version, setVersion] = useState(0);
  const [saved, setSaved] = useState<string[]>([]);
  const [assessmentKey, setAssessmentKey] = useState<keyof typeof ASSESSMENT_NAMES>('general');

  useEffect(() => {
    fetch('/api/admin/cms/bookkeeping').then(async (response) => {
      const result = await response.json();
      if (!response.ok || !result.content) throw new Error(result.error || 'Could not load content');
      setContent(inOrder(result.content));
      setSaved(result.content.services.map((item: BookkeepingService) => item.id));
    }).catch((error: Error) => setLoadError(error.message || 'Could not load content'));
  }, []);

  // The editor never starts from the built-in text when loading fails: saving it would replace the live page.
  if (loadError) return <p role="alert" className="py-12 text-center text-sm text-red-600">{loadError}. Reload the page to try again.</p>;
  if (!content) return <div className="py-12 text-center text-slate-500">Loading Bookkeeping page content…</div>;

  const change = (next: (current: BookkeepingContent) => BookkeepingContent) => { setContent((current) => (current ? next(current) : current)); setDirty(true); };
  const updateService = (id: string, patch: Partial<BookkeepingService>) => change((current) => ({ ...current, services: current.services.map((item) => (item.id === id ? { ...item, ...patch } : item)) }));
  const updatePlan = (id: string, patch: Partial<BookkeepingPlan>) => change((current) => ({ ...current, plans: current.plans.map((item) => (item.id === id ? { ...item, ...patch } : item)) }));
  const updateHourly = (patch: Partial<HourlyPlan>) => change((current) => ({ ...current, hourly: { ...current.hourly, ...patch } }));
  const updateAssessment = (key: keyof typeof ASSESSMENT_NAMES, update: (assessment: EditableAssessment) => EditableAssessment) => change((current) => {
    const base = current.assessments[key] || defaultAssessment(key);
    return { ...current, assessments: { ...current.assessments, [key]: update(base) } };
  });

  const renameTab = (index: number, name: string) => {
    const old = content.tabs[index];
    if (name === old) return true;
    if (!name || content.tabs.includes(name)) { toast.error('Every service tab needs its own name.'); return false; }
    change((current) => ({
      ...current,
      tabs: current.tabs.map((tab, i) => (i === index ? name : tab)),
      services: current.services.map((service) => ({ ...service, tabs: service.tabs.map((tab) => (tab === old ? name : tab)) })),
    }));
    return true;
  };
  const removeTab = (index: number) => change((current) => ({
    ...current,
    tabs: current.tabs.filter((_, i) => i !== index),
    services: current.services.map((service) => ({ ...service, tabs: service.tabs.filter((tab) => tab !== current.tabs[index]) })),
  }));
  const addTab = () => change((current) => {
    let name = 'New tab';
    for (let n = 2; current.tabs.includes(name); n += 1) name = `New tab ${n}`;
    return { ...current, tabs: [...current.tabs, name] };
  });

  const createService = () => {
    const id = `service-${Date.now()}`;
    const number = Math.max(0, ...content.services.map((item) => Number(item.code.match(/(\d+)$/)?.[1] || 0))) + 1;
    const service: BookkeepingService = {
      id,
      name: '',
      code: `CB-BOOK-${String(number).padStart(3, '0')}`,
      slug: '',
      category: 'Bookkeeping Services',
      type: SERVICE_TYPES[0],
      cardHeading: '',
      badge: '',
      shortDescription: '',
      fullDescription: '',
      features: [],
      icon: 'chart',
      iconImage: '',
      thumbnail: '',
      status: 'Draft',
      order: Math.max(0, ...content.services.map((item) => item.order)) + 1,
      tabs: [...content.tabs],
      industries: [...INDUSTRY_AVAILABILITY, ...content.extraIndustries],
      plans: [...PRICING_OPTIONS],
      seo: emptySeo(),
    };
    change((current) => ({ ...current, services: [...current.services, service] }));
    setOpen(id);
  };
  const removeService = (service: BookkeepingService) => {
    if (!window.confirm(`Remove “${service.name || 'this new service'}”? It disappears from the website when you save.`)) return;
    change((current) => ({ ...current, services: current.services.filter((item) => item.id !== service.id) }));
  };

  const save = async () => {
    const problem = problemWith(content);
    if (problem) { toast.error(problem); return; }
    setSaving(true);
    try {
      const response = await fetch('/api/admin/cms/bookkeeping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not save content');
      setContent(inOrder(result.content));
      setSaved(result.content.services.map((item: BookkeepingService) => item.id));
      setDirty(false);
      setVersion((count) => count + 1);
      toast.success('Bookkeeping page saved.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save content');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8" key={version}>
      <section className={boxClass}>
        <div>
          <h4 className="font-semibold text-slate-900">Section 2: accounting standards</h4>
          <p className="mt-1 text-sm text-slate-500">Shown a few at a time under the hero, fading from one group to the next. The hero itself is edited in Settings → Website content → Hero sections.</p>
        </div>
        <Lines title="Standards" value={content.standards.items} onChange={(items) => change((current) => ({ ...current, standards: { ...current.standards, items } }))} />
        <Text title="Line under the standards" value={content.standards.note} onChange={(note) => change((current) => ({ ...current, standards: { ...current.standards, note } }))} area={2} maxLength={300} />
      </section>

      <section className={boxClass}>
        <h4 className="font-semibold text-slate-900">Service tabs on the Bookkeeping page</h4>
        <Text title="Line above the tabs" value={content.selectorHint} onChange={(selectorHint) => change((current) => ({ ...current, selectorHint }))} maxLength={200} />
        <div className="space-y-2">
          {content.tabs.map((tab, index) => (
            <div key={index} className="flex gap-2">
              <TabName label={`Service tab ${index + 1}`} value={tab} onRename={(name) => renameTab(index, name)} />
              <button type="button" aria-label={`Remove tab ${tab}`} onClick={() => removeTab(index)} className="rounded-lg border border-slate-200 px-3 text-red-600"><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
        <button type="button" onClick={addTab} className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-slate-100 px-3 text-sm font-semibold"><Plus size={16} /> Add tab</button>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h4 className="text-lg font-bold text-slate-900">Bookkeeping services</h4>
            <p className="text-sm text-slate-500">Create and configure a bookkeeping service that will be displayed on the Career Bridge.Studio website.</p>
          </div>
          <button type="button" onClick={createService} className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-[#111827] px-4 text-sm font-semibold text-white"><Plus size={16} /> Create a New Bookkeeping Service</button>
        </div>
        {content.services.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">No services yet.</p>}
        {content.services.map((service) => (
          <article key={service.id} className={boxClass}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#111827] text-[#FACC15]"><ServiceIconView icon={service.icon} image={service.iconImage} className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <h5 className="font-semibold text-slate-900">{service.name || 'New service'}</h5>
                <p className="text-xs text-slate-500 [overflow-wrap:anywhere]">{[service.code, service.category, `/services/${service.slug || '…'}`].filter(Boolean).join(' · ')}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_STYLE[service.status]}`}>{service.status}</span>
              {service.status === 'Active' && !dirty && <a href={`/services/${service.slug}`} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-slate-700"><ExternalLink size={15} /> View</a>}
              <button type="button" aria-expanded={open === service.id} onClick={() => setOpen(open === service.id ? '' : service.id)} className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-slate-100 px-3 text-sm font-semibold"><Pencil size={15} /> {open === service.id ? 'Close' : 'Edit'}</button>
              <button type="button" onClick={() => removeService(service)} className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-sm text-red-600"><Trash2 size={15} /> Remove</button>
            </div>
            {open === service.id && (
              <ServiceForm
                service={service}
                isNew={!saved.includes(service.id)}
                content={content}
                onChange={(patch) => updateService(service.id, patch)}
                onAddIndustry={(name) => change((current) => {
                  const existing = [...INDUSTRY_AVAILABILITY, ...current.extraIndustries].find((item) => item.toLowerCase() === name.toLowerCase());
                  const chosen = existing || name;
                  return {
                    ...current,
                    extraIndustries: existing ? current.extraIndustries : [...current.extraIndustries, chosen],
                    services: current.services.map((item) => (item.id === service.id && !item.industries.includes(chosen) ? { ...item, industries: [...item.industries, chosen] } : item)),
                  };
                })}
                onRemoveIndustry={(name) => change((current) => ({
                  ...current,
                  extraIndustries: current.extraIndustries.filter((item) => item !== name),
                  services: current.services.map((item) => ({ ...item, industries: item.industries.filter((industry) => industry !== name) })),
                }))}
              />
            )}
          </article>
        ))}
      </section>

      <section className="space-y-4">
        <h4 className="text-lg font-bold text-slate-900">Plans and prices</h4>
        {content.plans.map((plan) => (
          <article key={plan.id} className={boxClass}>
            <h5 className="font-semibold text-slate-800">{plan.option} plan</h5>
            <div className="grid gap-4 sm:grid-cols-2">
              <Text title="Plan name" value={plan.name} onChange={(name) => updatePlan(plan.id, { name })} maxLength={120} />
              <Text title="Description" value={plan.description} onChange={(description) => updatePlan(plan.id, { description })} maxLength={400} />
              <Text title="Price" value={plan.price} onChange={(price) => updatePlan(plan.id, { price })} placeholder="$199" maxLength={40} />
              <Text title="Price period" value={plan.period} onChange={(period) => updatePlan(plan.id, { period })} placeholder="/ month" maxLength={40} />
              <Text title="Price note" value={plan.priceNote} onChange={(priceNote) => updatePlan(plan.id, { priceNote })} hint="Empty hides the note." maxLength={60} />
              <label className={choiceClass}><input type="checkbox" checked={plan.popular} onChange={(event) => updatePlan(plan.id, { popular: event.target.checked })} className="h-4 w-4 accent-[#111827]" /> Mark as most popular</label>
              <Lines title="Limitations" value={plan.limits} onChange={(limits) => updatePlan(plan.id, { limits })} />
            </div>
          </article>
        ))}
        <article className={boxClass}>
          <h5 className="font-semibold text-slate-800">Hourly Rate Pricing</h5>
          <div className="grid gap-4 sm:grid-cols-2">
            <Text title="Plan name" value={content.hourly.name} onChange={(name) => updateHourly({ name })} maxLength={120} />
            <Text title="Description" value={content.hourly.description} onChange={(description) => updateHourly({ description })} maxLength={400} />
            <Text title="Rate" value={content.hourly.rate} onChange={(rate) => updateHourly({ rate })} maxLength={60} />
            <Text title="Rate note" value={content.hourly.rateNote} onChange={(rateNote) => updateHourly({ rateNote })} maxLength={60} />
            <Lines title="Flexible Service Features" value={content.hourly.features} onChange={(features) => updateHourly({ features })} />
          </div>
        </article>
      </section>

      <section className={boxClass}>
        <div>
          <h4 className="text-lg font-bold text-slate-900">Industry assessment forms</h4>
          <p className="mt-1 text-sm text-slate-500">Edit the wording, displayed numbers, answer options and plan recommendation for each industry form.</p>
        </div>
        <label className="block max-w-md">
          <span className={labelClass}>Assessment form</span>
          <select className={fieldClass} value={assessmentKey} onChange={(event) => setAssessmentKey(event.target.value as keyof typeof ASSESSMENT_NAMES)}>
            {Object.entries(ASSESSMENT_NAMES).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
        {(() => {
          const assessment = content.assessments[assessmentKey] || defaultAssessment(assessmentKey);
          const patchAssessment = (patch: Partial<EditableAssessment>) => updateAssessment(assessmentKey, (current) => ({ ...current, ...patch }));
          return <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Text title="Assessment heading" value={assessment.heading} onChange={(heading) => patchAssessment({ heading })} maxLength={180} />
              <Text title="Form title" value={assessment.barTitle} onChange={(barTitle) => patchAssessment({ barTitle })} maxLength={120} />
              <Text title="Introduction" value={assessment.intro} onChange={(intro) => patchAssessment({ intro })} area={3} maxLength={1000} wide />
              <Text title="Result heading" value={assessment.resultTitle} onChange={(resultTitle) => patchAssessment({ resultTitle })} maxLength={160} />
              <Text title="Final button label" value={assessment.submitLabel} onChange={(submitLabel) => patchAssessment({ submitLabel })} maxLength={100} />
              <Text title="Recommendation disclaimer" value={assessment.disclaimer} onChange={(disclaimer) => patchAssessment({ disclaimer })} area={3} maxLength={1000} wide />
            </div>
            {assessment.steps.map((step, stepIndex) => <article key={stepIndex} className="space-y-4 rounded-xl border border-slate-200 p-4">
              <Text title={`Step ${stepIndex + 1} heading`} value={step.title} onChange={(title) => patchAssessment({ steps: assessment.steps.map((item, index) => index === stepIndex ? { ...item, title } : item) })} maxLength={120} />
              {step.sections.map((section, sectionIndex) => <div key={sectionIndex} className="space-y-3 rounded-lg bg-slate-50 p-3 sm:p-4">
                <div className="grid gap-3 sm:grid-cols-[100px_1fr]">
                  <Text title="Display number" value={section.number == null ? '' : String(section.number)} onChange={(value) => patchAssessment({ steps: assessment.steps.map((item, si) => si !== stepIndex ? item : { ...item, sections: item.sections.map((part, pi) => pi === sectionIndex ? { ...part, number: value.trim() ? Math.max(1, Math.min(99, Number(value) || 1)) : undefined } : part) }) })} maxLength={2} />
                  <Text title="Section heading" value={section.title} onChange={(title) => patchAssessment({ steps: assessment.steps.map((item, si) => si !== stepIndex ? item : { ...item, sections: item.sections.map((part, pi) => pi === sectionIndex ? { ...part, title } : part) }) })} maxLength={240} />
                </div>
                {section.questions.map((question, questionIndex) => <div key={question.id} className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-2">
                  <p className="text-xs font-bold text-slate-500 sm:col-span-2">Question {questionIndex + 1} · {question.type}</p>
                  <Text title="Question label" value={question.label} onChange={(label) => patchAssessment({ steps: assessment.steps.map((item, si) => si !== stepIndex ? item : { ...item, sections: item.sections.map((part, pi) => pi !== sectionIndex ? part : { ...part, questions: part.questions.map((entry, qi) => qi === questionIndex ? { ...entry, label } : entry) }) }) })} maxLength={240} wide />
                  <Text title="Placeholder" value={question.placeholder || ''} onChange={(placeholder) => patchAssessment({ steps: assessment.steps.map((item, si) => si !== stepIndex ? item : { ...item, sections: item.sections.map((part, pi) => pi !== sectionIndex ? part : { ...part, questions: part.questions.map((entry, qi) => qi === questionIndex ? { ...entry, placeholder } : entry) }) }) })} maxLength={200} />
                  {question.options && <Lines title="Answer choices" value={question.options.map((option) => option.label)} onChange={(labels) => patchAssessment({ steps: assessment.steps.map((item, si) => si !== stepIndex ? item : { ...item, sections: item.sections.map((part, pi) => pi !== sectionIndex ? part : { ...part, questions: part.questions.map((entry, qi) => qi === questionIndex ? { ...entry, options: labels.map((label, index) => ({ label, tier: entry.options?.[index]?.tier })) } : entry) }) }) })} />}
                </div>)}
              </div>)}
            </article>)}
            <h5 className="font-semibold text-slate-800">Suggested plans</h5>
            {assessment.planLogic.map((plan, index) => <div key={index} className="grid gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-2">
              <Text title={`Plan ${index + 1} name`} value={plan.name} onChange={(name) => patchAssessment({ planLogic: assessment.planLogic.map((item, i) => i === index ? { ...item, name } : item) })} maxLength={120} />
              <Lines title="Recommendation points" value={plan.points} onChange={(points) => patchAssessment({ planLogic: assessment.planLogic.map((item, i) => i === index ? { ...item, points } : item) })} />
            </div>)}
          </div>;
        })()}
      </section>

      <section className={boxClass}>
        <h4 className="text-lg font-bold text-slate-900">Consultation section defaults</h4>
        <p className="text-sm text-slate-600">These defaults are used on the general Other Industries consultation page. Industry-specific pages keep their own PDF wording. Meeting duration stays at 30 minutes to match the approved booking flow.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Text title="Consultation heading" value={content.consultationDefaults.title} onChange={(title) => change((current) => ({ ...current, consultationDefaults: { ...current.consultationDefaults, title } }))} maxLength={180} />
          <Text title="Calendar panel heading" value={content.consultationDefaults.panelTitle} onChange={(panelTitle) => change((current) => ({ ...current, consultationDefaults: { ...current.consultationDefaults, panelTitle } }))} maxLength={180} />
          <Text title="Consultation description" value={content.consultationDefaults.description} onChange={(description) => change((current) => ({ ...current, consultationDefaults: { ...current.consultationDefaults, description } }))} area={3} maxLength={800} wide />
          <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">Meeting duration: 30 minutes</p>
        </div>
      </section>

      {/* Sits above the language switch in the corner. */}
      <div className="sticky bottom-16 flex flex-wrap items-center justify-end gap-3">
        {dirty && <p role="status" className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-800 shadow">Not saved yet. The website changes after you save.</p>}
        <button type="button" onClick={save} disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#111827] px-5 py-2.5 text-sm font-semibold text-white shadow-lg disabled:opacity-60"><Save size={16} /> {saving ? 'Saving…' : 'Save Bookkeeping Page'}</button>
      </div>
    </div>
  );
}
