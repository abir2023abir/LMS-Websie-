'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock3, Globe2, Video } from 'lucide-react';
import {
  ACCOUNTING_PLATFORMS,
  ASSESSMENT_STORAGE_KEY,
  BOOKKEEPING_TIMES,
  BUSINESS_STRUCTURES,
  CONSULTATION_METHODS,
  EMPLOYEE_RANGES,
  REVENUE_RANGES,
  TRANSACTION_RANGES,
  type SavedAssessment,
} from '@/lib/bookkeeping/shared';

// The 30-minute bookkeeping consultation (client PDF pages 67–69), shown on the Contact page.

const HOME_ZONE = 'Asia/Dhaka';
const PAYROLL = ['Yes', 'No', 'Not Sure'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const COMMON_ZONES = ['Asia/Dhaka', 'Asia/Kolkata', 'Asia/Dubai', 'Europe/London', 'Europe/Berlin', 'America/New_York', 'America/Chicago', 'America/Los_Angeles', 'Australia/Sydney', 'UTC'];
const field = 'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-[#111827] focus:ring-2 focus:ring-[#FACC15]';
const label = 'block text-xs font-bold text-slate-600';

const key = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const dayKey = (instant: Date, zone: string) => new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(instant);

/** The moment a Bangladesh date and "1:30 pm" start. */
function instantOf(date: string, slot: string) {
  const [, hours, minutes, half] = slot.match(/^(\d{1,2}):(\d{2}) (am|pm)$/)!;
  const hour = (Number(hours) % 12) + (half === 'pm' ? 12 : 0);
  return new Date(`${date}T${String(hour).padStart(2, '0')}:${minutes}:00+06:00`);
}

const longDate = (instant: Date, zone: string) => instant.toLocaleDateString('en-US', { timeZone: zone, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

/** A slot as the visitor's clock shows it, noting when that is another day. */
function shownTime(date: string, slot: string, zone: string) {
  const instant = instantOf(date, slot);
  const time = instant.toLocaleTimeString('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).toLowerCase();
  const day = dayKey(instant, zone);
  return { time, shift: day === date ? '' : day < date ? 'Previous day' : 'Next day' };
}

function Choice({ legend, name, options, value, onChange }: { legend: string; name: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <fieldset>
      <legend className={label}>{legend}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3.5 text-sm font-semibold ${value === option ? 'border-[#111827] bg-[#FEF9C3]' : 'border-slate-200 hover:border-[#111827]'}`}>
            <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} className="h-4 w-4 accent-[#111827]" />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Select({ title, value, onChange, options, placeholder, required = false }: { title: ReactNode; value: string; onChange: (value: string) => void; options: string[]; placeholder: string; required?: boolean }) {
  // An answer carried over from an industry assessment may use its own wording.
  const all = value && !options.includes(value) ? [value, ...options] : options;
  return (
    <label className={label}>
      {title}
      <select required={required} value={value} onChange={(event) => onChange(event.target.value)} className={field}>
        <option value="">{placeholder}</option>
        {all.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

export default function BookkeepingBookingForm({ industry, industries, planNames, initialPlan = '', serviceName = '', showAssessment = false }: {
  industry: { slug: string; name: string; title: string; description: string; panelTitle?: string };
  industries: string[];
  planNames: string[];
  initialPlan?: string;
  serviceName?: string;
  showAssessment?: boolean;
}) {
  const todayKey = dayKey(new Date(), HOME_ZONE);
  const [year, monthNumber, dayNumber] = todayKey.split('-').map(Number);
  const today = new Date(year, monthNumber - 1, dayNumber);
  const lastDay = new Date(year, monthNumber - 1, dayNumber + 45);
  const [month, setMonth] = useState(new Date(year, monthNumber - 1, 1));
  const [zone, setZone] = useState(HOME_ZONE);
  const [zones, setZones] = useState(COMMON_ZONES);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [booked, setBooked] = useState<string[]>([]);
  const [refresh, setRefresh] = useState(0);
  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', company: '', industry: industry.name, structure: '', plan: initialPlan,
    transactions: '', revenue: '', employees: '', software: '', payroll: '', method: 'Google Meet', notes: '',
  });
  const [assessment, setAssessment] = useState<SavedAssessment | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const picked = useRef(time);
  picked.current = time;
  const set = (name: keyof typeof form) => (value: string) => setForm((current) => ({ ...current, [name]: value }));

  const applySavedAssessment = useCallback(() => {
    try {
      const saved = JSON.parse(window.sessionStorage.getItem(ASSESSMENT_STORAGE_KEY) || 'null') as SavedAssessment | null;
      if (!saved || saved.industry !== industry.slug) return;
      setAssessment(saved);
      const { prefill } = saved;
      const payroll = PAYROLL.find((item) => item.toLowerCase() === (prefill.payroll || '').toLowerCase()) || '';
      setForm((current) => ({
        ...current,
        plan: current.plan || saved.plan,
        structure: prefill.structure || '',
        transactions: prefill.transactions || '',
        revenue: prefill.revenue || '',
        employees: prefill.employees || '',
        software: prefill.software || '',
        payroll,
      }));
    } catch {
      /* Nothing was saved. */
    }
  }, [industry.slug]);

  useEffect(() => {
    try {
      const own = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const supported = (Intl as unknown as { supportedValuesOf?: (kind: string) => string[] }).supportedValuesOf?.('timeZone') || COMMON_ZONES;
      setZones(Array.from(new Set([...(own ? [own] : []), HOME_ZONE, ...supported, 'UTC'])));
      if (own) setZone(own);
    } catch {
      /* Keep Bangladesh time. */
    }
    applySavedAssessment();
  }, [applySavedAssessment]);

  useEffect(() => {
    if (showAssessment) setStep(2);
  }, [showAssessment]);

  useEffect(() => {
    const showEstimate = () => {
      applySavedAssessment();
      setStep(2);
    };
    window.addEventListener('bookkeeping:show-estimate', showEstimate);
    return () => window.removeEventListener('bookkeeping:show-estimate', showEstimate);
  }, [applySavedAssessment]);

  useEffect(() => {
    if (!date) return;
    let active = true;
    fetch(`/api/messages?availability=1&duration=30&date=${encodeURIComponent(date)}`)
      .then((response) => response.json())
      .then((data) => {
        if (!active) return;
        const taken: string[] = data.bookedTimes || [];
        setBooked(taken);
        // A chosen time that has been taken or has passed is let go, back on the calendar.
        const slot = picked.current;
        if (slot && (taken.includes(slot) || instantOf(date, slot) <= new Date())) {
          setTime('');
          setStep(1);
          card.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      })
      .catch(() => { if (active) setBooked([]); });
    return () => { active = false; };
  }, [date, refresh]);

  const days = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(first.getDay()).fill(null), ...Array.from({ length: count }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index + 1))] as (Date | null)[];
  }, [month]);

  const chosen = date && time ? { ...shownTime(date, time, zone), day: longDate(instantOf(date, time), zone) } : null;
  const dateLabel = date ? longDate(new Date(`${date}T12:00:00+06:00`), HOME_ZONE) : '';
  const plans = initialPlan && !planNames.includes(initialPlan) ? [initialPlan, ...planNames] : planNames;

  const move = (next: 1 | 2) => {
    setStep(next);
    setError('');
    card.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!chosen) { move(1); return; }
    setSending(true);
    setError('');
    const lines = [
      'Bookkeeping consultation (30 minutes)',
      `Industry: ${form.industry}`,
      serviceName && `Selected service: ${serviceName}`,
      form.plan && `Selected plan: ${form.plan}`,
      `Meeting (Bangladesh time): ${dateLabel} at ${time}`,
      zone !== HOME_ZONE && `Meeting (visitor's time, ${zone}): ${chosen.day} at ${chosen.time}`,
      `Preferred method: ${form.method}`,
      `Company: ${form.company}`,
      form.structure && `Business structure: ${form.structure}`,
      form.transactions && `Monthly transactions: ${form.transactions}`,
      form.revenue && `Annual gross revenue: ${form.revenue}`,
      form.employees && `Employees: ${form.employees}`,
      form.software && `Accounting software: ${form.software}`,
      form.payroll && `Payroll support: ${form.payroll}`,
      form.notes.trim() && `Notes: ${form.notes.trim()}`,
    ].filter(Boolean).join('\n');
    const answers = assessment?.lines.length ? `\n\nAssessment answers (suggested plan: ${assessment.plan})\n${assessment.lines.join('\n')}` : '';
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'service',
          duration: 30,
          name: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
          email: form.email,
          phone: form.phone,
          topic: `bookkeeping: ${[form.industry, serviceName].filter(Boolean).join(' — ')}`,
          billing: form.plan,
          company: form.company,
          monthlyRevenue: form.revenue,
          appointmentDate: date,
          appointmentTime: time,
          text: `${lines}${answers}`,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || 'Could not send your request.');
      setSent(true);
      card.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Could not send your request.');
      setRefresh((count) => count + 1);
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-28 bg-[#111827] px-3 py-6 text-white sm:px-6 sm:py-20">
      <div className="mx-auto max-w-5xl">
        <header className="mx-auto mb-4 max-w-3xl text-center sm:mb-10">
          <p className="text-xs font-extrabold tracking-[0.16em] text-[#FACC15]">TALK WITH OUR TEAM</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-4xl">{industry.title}</h2>
          <p className="mx-auto mt-2 max-w-2xl text-[13px] leading-relaxed text-slate-300 sm:mt-3 sm:text-base">{industry.description}</p>
        </header>

        <div ref={card} className="scroll-mt-28 overflow-hidden rounded-3xl bg-white text-slate-800 shadow-2xl">
          {sent && chosen ? (
            <div role="status" className="p-8 text-center sm:p-12">
              <CheckCircle2 aria-hidden="true" className="mx-auto h-14 w-14 text-emerald-600" />
              <h3 className="mt-4 font-display text-2xl font-extrabold">Your request is with our team</h3>
              <p className="mt-2 text-sm font-bold"><span>{chosen.day}</span><span aria-hidden="true"> · </span><span data-no-translate>{chosen.time} ({zone})</span></p>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">Our team will review your request and confirm the meeting.</p>
            </div>
          ) : step === 1 ? (
            <div className="grid lg:grid-cols-[1.05fr_1fr]">
              <div className="bg-[#0f5dbb] p-3 text-white sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CalendarDays aria-hidden="true" className="hidden h-6 w-6 sm:block" />
                    <h3 className="font-display text-base font-bold leading-snug sm:mt-3 sm:text-xl">{industry.panelTitle || 'Business Bookkeeping Consultation'}</h3>
                  </div>
                  <p className="shrink-0 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold">30 minutes</p>
                </div>
                <p className="mt-1.5 text-xs text-blue-100 sm:text-sm">Choose a day and preferred time. Times are displayed in the selected time zone.</p>
                <div className="mt-3 flex items-center justify-between sm:mt-6">
                  <h4 className="font-semibold">{month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h4>
                  <div className="flex gap-2">
                    <button type="button" aria-label="Previous month" disabled={month <= new Date(year, monthNumber - 1, 1)} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="rounded-full p-2.5 hover:bg-white/15 disabled:opacity-30"><ChevronLeft size={18} /></button>
                    <button type="button" aria-label="Next month" disabled={new Date(month.getFullYear(), month.getMonth() + 1, 1) > lastDay} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="rounded-full p-2.5 hover:bg-white/15 disabled:opacity-30"><ChevronRight size={18} /></button>
                  </div>
                </div>
                <div className="mt-1 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase text-blue-100">{WEEKDAYS.map((day) => <span key={day} className="py-1">{day}</span>)}</div>
                <div className="grid grid-cols-7 gap-1 text-center">
                  {days.map((day, index) => {
                    if (!day) return <span key={`empty-${index}`} />;
                    const value = key(day);
                    const disabled = day < today || day > lastDay || day.getDay() === 0 || day.getDay() === 6;
                    return <button key={value} type="button" disabled={disabled} aria-pressed={date === value} onClick={() => { if (value === date) return; setDate(value); setTime(''); setBooked([]); }} className={`mx-auto flex h-9 w-full max-w-9 items-center justify-center rounded-full text-sm transition ${date === value ? 'bg-white font-bold text-[#0f5dbb]' : disabled ? 'cursor-not-allowed text-blue-200/40' : 'hover:bg-white/20'}`}>{day.getDate()}</button>;
                  })}
                </div>
                <ul className="mt-3 space-y-2 border-t border-white/15 pt-3 text-xs text-blue-100 sm:mt-6 sm:pt-4">
                  <li className="flex items-center gap-2"><Video aria-hidden="true" size={15} /><span>Google Meet / Online Meeting</span><span aria-hidden="true">·</span><span>Link after confirmation</span></li>
                  <li className="flex items-center gap-2"><Clock3 aria-hidden="true" size={15} /><span>Meeting Duration: 30 Minutes</span></li>
                </ul>
                <label className="mt-3 block text-xs font-bold text-blue-100">
                  <span className="flex items-center gap-2"><Globe2 aria-hidden="true" size={15} /><span>Selected Time Zone</span></span>
                  <select value={zone} onChange={(event) => setZone(event.target.value)} data-no-translate className="mt-1.5 w-full rounded-lg border-0 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-[#FACC15]">
                    {zones.map((item) => <option key={item} value={item}>{item.replace(/_/g, ' ')}</option>)}
                  </select>
                </label>
              </div>

              <div className="p-3.5 sm:p-7">
                <h3 className="font-display text-base font-bold sm:text-lg">Available Meeting Times</h3>
                <p className="mt-1 flex flex-wrap gap-x-1.5 text-xs text-slate-500"><span>Selected Date:</span><span className="font-bold text-slate-700">{dateLabel || 'Not selected'}</span></p>
                {date ? (
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {BOOKKEEPING_TIMES.map((slot) => {
                      const shown = shownTime(date, slot, zone);
                      const disabled = booked.includes(slot) || instantOf(date, slot) <= new Date();
                      return (
                        <button key={slot} type="button" disabled={disabled} aria-pressed={time === slot} onClick={() => { setTime(slot); setError(''); }} className={`flex min-h-11 flex-col items-center justify-center rounded-lg border px-2 py-1.5 text-sm font-semibold transition ${time === slot ? 'border-[#111827] bg-[#FEF9C3]' : disabled ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through' : 'border-slate-200 hover:border-[#111827]'}`}>
                          <span data-no-translate>{shown.time}</span>
                          {shown.shift && <span className="text-[10px] font-bold text-[#A16207]">{shown.shift}</span>}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-4 rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">Select a date to see available meeting times.</p>
                )}
                {error && <p role="alert" className="mt-4 text-sm font-semibold text-rose-600">{error}</p>}
                <button type="button" disabled={!time} onClick={() => move(2)} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#111827] px-6 text-sm font-extrabold text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"><span>Continue</span><ArrowRight aria-hidden="true" size={16} /></button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="p-4 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg font-extrabold sm:text-2xl">Your Personal &amp; Business Details</h3>
                <button type="button" onClick={() => move(1)} className="inline-flex min-h-10 items-center gap-1 text-xs font-bold underline"><ArrowLeft aria-hidden="true" size={14} /><span>Edit time</span></button>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className={label}><span>First Name *</span><input required maxLength={80} autoComplete="given-name" value={form.firstName} onChange={(event) => set('firstName')(event.target.value)} className={field} /></label>
                <label className={label}><span>Last Name *</span><input required maxLength={80} autoComplete="family-name" value={form.lastName} onChange={(event) => set('lastName')(event.target.value)} className={field} /></label>
                <label className={label}><span>Email Address *</span><input required type="email" maxLength={160} autoComplete="email" value={form.email} onChange={(event) => set('email')(event.target.value)} className={field} /></label>
                <label className={label}><span>{form.method === 'Phone Call' ? 'Phone Number *' : 'Phone Number'}</span><input type="tel" required={form.method === 'Phone Call'} maxLength={40} autoComplete="tel" value={form.phone} onChange={(event) => set('phone')(event.target.value)} className={field} /></label>
                <label className={`${label} sm:col-span-2`}><span>Business / Company Name *</span><input required maxLength={160} autoComplete="organization" value={form.company} onChange={(event) => set('company')(event.target.value)} className={field} /></label>
                <Select title={<span>Business Industry *</span>} required value={form.industry} onChange={set('industry')} options={industries} placeholder="Select Business Industry" />
                <Select title={<span>Business Structure</span>} value={form.structure} onChange={set('structure')} options={BUSINESS_STRUCTURES} placeholder="Select Business Structure" />
                <Select title={<span>Selected Bookkeeping Plan</span>} value={form.plan} onChange={set('plan')} options={plans} placeholder="Select a plan" />
                <Select title={<span>Monthly Transaction Volume</span>} value={form.transactions} onChange={set('transactions')} options={TRANSACTION_RANGES} placeholder="Select Transaction Range" />
                <Select title={<span>Annual Gross Revenue</span>} value={form.revenue} onChange={set('revenue')} options={REVENUE_RANGES} placeholder="Select Revenue Range" />
                <Select title={<span>Number of Employees</span>} value={form.employees} onChange={set('employees')} options={EMPLOYEE_RANGES} placeholder="Select Employee Range" />
                <Select title={<span>Current Accounting Software</span>} value={form.software} onChange={set('software')} options={ACCOUNTING_PLATFORMS} placeholder="Select Accounting Platform" />
                <Choice legend="Do You Need Payroll Support?" name="payroll" options={PAYROLL} value={form.payroll} onChange={set('payroll')} />
                <div className="sm:col-span-2"><Choice legend="Preferred Consultation Method" name="method" options={CONSULTATION_METHODS} value={form.method} onChange={set('method')} /></div>
                <label className={label}><span>Selected Consultation Date</span><input readOnly value={chosen ? chosen.day : ''} data-no-translate className={`${field} bg-slate-50`} /></label>
                <label className={label}><span>Selected Meeting Time</span><input readOnly value={chosen ? `${chosen.time} (${zone.replace(/_/g, ' ')})` : ''} data-no-translate className={`${field} bg-slate-50`} /></label>
                <label className={`${label} sm:col-span-2`}><span>Additional Notes</span><textarea rows={4} maxLength={1500} value={form.notes} onChange={(event) => set('notes')(event.target.value)} className={`${field} resize-y`} /></label>
              </div>
              {assessment && <p className="mt-4 rounded-xl bg-[#FEF9C3] px-3.5 py-3 text-xs font-semibold">Your assessment answers will be sent with this request.</p>}
              {error && <p role="alert" className="mt-4 text-sm font-semibold text-rose-600">{error}</p>}
              <button type="submit" disabled={sending} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#111827] px-7 text-sm font-extrabold text-white hover:bg-black disabled:opacity-50 sm:w-auto"><span>{sending ? 'Sending…' : 'Request Consultation'}</span><ArrowRight aria-hidden="true" size={16} /></button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
