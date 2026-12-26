'use client';

import { useState, type ReactNode } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { textLength } from '@/lib/hero-types';

export const fieldClass = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FACC15]';
export const labelClass = 'mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500';

/** A text box that counts its characters and turns red outside its limits. Never cuts what is typed. */
export function CountedField({ title, value, onChange, max, min = 0, area, hint, placeholder }: { title: string; value: string; onChange: (value: string) => void; max: number; min?: number; area?: number; hint?: string; placeholder?: string }) {
  const count = textLength(value);
  const wrong = count > max || count < min;
  const rule = min === max ? `exactly ${max}` : min ? `${min}–${max}` : `at most ${max}`;
  const props = { className: `${fieldClass} ${wrong ? '!border-red-500' : ''}`, value, placeholder, 'aria-invalid': wrong, onChange: (event: { target: { value: string } }) => onChange(event.target.value) };
  return (
    <label className="block">
      <span className={labelClass}>{title}</span>
      {area ? <textarea rows={area} {...props} /> : <input {...props} />}
      <span className="mt-1 flex justify-between gap-3 text-xs">
        <span className="text-slate-500">{hint}</span>
        <span className={`shrink-0 font-bold tabular-nums ${wrong ? 'text-red-600' : 'text-slate-500'}`}>{count} / {rule}</span>
      </span>
    </label>
  );
}

export function PlainField({ title, value, onChange, hint, placeholder, disabled }: { title: string; value: string; onChange?: (value: string) => void; hint?: string; placeholder?: string; disabled?: boolean }) {
  return (
    <label className="block">
      <span className={labelClass}>{title}</span>
      <input className={`${fieldClass} ${disabled ? 'bg-slate-50 text-slate-500' : ''}`} value={value} placeholder={placeholder} disabled={disabled} onChange={(event) => onChange?.(event.target.value)} />
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

/** A button that opens the file chooser, prepares the picture and hands it over. */
export function UploadButton({ children, onFile }: { children: ReactNode; onFile: (file: File) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  return (
    <label className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-slate-100 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-200 focus-within:ring-2 focus-within:ring-[#FACC15] ${busy ? 'pointer-events-none opacity-60' : ''}`}>
      {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}{children}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          setBusy(true);
          try {
            await onFile(file);
          } catch (problem) {
            toast.error(problem instanceof Error ? problem.message : 'Could not read that picture.');
          } finally {
            setBusy(false);
          }
        }}
      />
    </label>
  );
}

/** Sends a form to a CMS address. Returns the saved content, or throws the server's own sentence. */
export async function saveCms<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new Error(result?.error || 'Could not save. Try again.');
  return result.content as T;
}
