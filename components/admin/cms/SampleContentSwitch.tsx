'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { saveCms } from './CmsFields';

/** Turns the labelled sample content on or off for the whole site. */
export default function SampleContentSwitch() {
  const [on, setOn] = useState<boolean | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/cms/sample-content', { cache: 'no-store' }).then(async (response) => {
      const result = await response.json().catch(() => null);
      if (!response.ok || typeof result?.on !== 'boolean') throw new Error(result?.error || 'Could not load the setting');
      setOn(result.on);
    }).catch((problem: Error) => setError(problem.message));
  }, []);

  if (error) return <p role="alert" className="py-12 text-center text-sm text-red-600">{error}. Reload the page to try again.</p>;
  if (on === null) return <p className="py-12 text-center text-sm text-slate-500">Loading…</p>;

  const change = async () => {
    setSaving(true);
    try {
      await saveCms('/api/admin/cms/sample-content', { on: !on });
      setOn(!on);
      toast.success(on ? 'Sample content is off. Empty parts are hidden again.' : 'Sample content is on.');
    } catch (problem) {
      toast.error(problem instanceof Error ? problem.message : 'Could not save.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <button type="button" role="switch" aria-checked={on} onClick={change} disabled={saving} className="flex min-h-12 items-center gap-3 text-left text-sm font-bold text-slate-900 disabled:opacity-60">
        <span className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${on ? 'bg-[#EAB308]' : 'bg-slate-300'}`}><span className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`} /></span>
        {on ? 'Sample content is showing on the website' : 'Sample content is off'}
      </button>
      <div className="space-y-2 text-sm leading-relaxed text-slate-600">
        <p>For reviewing the layout. Success Stories, Business Insights videos, Student Reviews, Client Experiences and Live Programmes show samples while they have no real content; “Latest from LMS” is filled up to ten cards. Every sample carries a “Sample” label.</p>
        <p>Samples are never mixed into your saved content. Add one real item and that part stops using samples.</p>
        <p className="rounded-lg bg-amber-100 px-3 py-2 font-semibold text-amber-900">Turn this off before customers use the site. Visitors should not see invented reviews.</p>
      </div>
    </div>
  );
}
