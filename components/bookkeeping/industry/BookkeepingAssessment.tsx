'use client';

import Link from 'next/link';
import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2 } from 'lucide-react';
import PicturePanel from '@/components/bookkeeping/industry/PicturePanel';
import { ASSESSMENT_STORAGE_KEY, contactHref, type SavedAssessment } from '@/lib/bookkeeping/shared';
import type { AssessmentQuestion, AssessmentSpec, AssessmentSummaryKey } from '@/lib/bookkeeping/types';

type Answers = Record<string, string[]>;
type Tier = 0 | 1 | 2 | 3;

/** Several answers on one line, each kept as its own piece of text so it can be translated. */
function Values({ values }: { values: string[] }) {
  return (
    <>
      {values.map((value, index) => (
        <Fragment key={value}>
          {index > 0 && <span aria-hidden="true">, </span>}
          <span>{value}</span>
        </Fragment>
      ))}
    </>
  );
}

/** Section 06: four steps, a running summary, then the suggested plan. */
export default function BookkeepingAssessment({ spec, preset, industry, sector, service, planNames }: {
  spec: AssessmentSpec;
  preset: Answers;
  industry: string;
  /** The business area picked on the way to the universal page. */
  sector?: string;
  service?: string;
  /** Plan names for the suggestion, in the order Light, Standard, Premium, Custom. */
  planNames: string[];
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(preset);
  const [missing, setMissing] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const questions = spec.steps.flatMap((item) => item.sections.flatMap((section) => section.questions.map((question) => ({ question, title: section.title }))));
  const sectionNumber = (stepIndex: number, sectionIndex: number) => spec.steps.slice(0, stepIndex).reduce((sum, item) => sum + item.sections.length, 0) + sectionIndex + 1;

  const summaryValues = (key: AssessmentSummaryKey) => questions.filter((item) => item.question.summary === key).flatMap((item) => (answers[item.question.id] || []).filter((value) => value.trim()));

  const tier = questions.reduce<Tier>((highest, { question }) => {
    const picked = answers[question.id] || [];
    const found = (question.options || []).filter((option) => picked.includes(option.label)).map((option) => option.tier ?? 0);
    return Math.max(highest, ...found) as Tier;
  }, 0);
  const planName = planNames[tier] || spec.planLogic[tier]?.name || '';

  const setAnswer = (question: AssessmentQuestion, value: string, checked = true) => {
    setAnswers((current) => {
      if (question.type !== 'checkbox') return { ...current, [question.id]: [value] };
      const picked = current[question.id] || [];
      return { ...current, [question.id]: checked ? [...picked, value] : picked.filter((item) => item !== value) };
    });
    setMissing((current) => current.filter((id) => id !== question.id));
  };

  // After Next, Back, the result or "Edit my answers", the keyboard continues from the new heading.
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    top.current?.querySelector<HTMLElement>('[data-step-focus]')?.focus({ preventScroll: true });
  }, [step, done]);

  const goTo = (next: number) => {
    moved.current = true;
    setStep(next);
    setMissing([]);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const save = () => {
    const first = (id: string) => answers[id]?.[0];
    const summaryFirst = (key: AssessmentSummaryKey) => summaryValues(key)[0];
    const saved: SavedAssessment = {
      industry,
      plan: planName,
      lines: questions
        .map(({ question, title }) => {
          const value = (answers[question.id] || []).filter((item) => item.trim()).join(', ');
          return value ? `${(question.label || title).replace(/:$/, '')}: ${value}` : '';
        })
        .filter(Boolean),
      prefill: {
        structure: first('structure') || first('business-structure'),
        transactions: summaryFirst('transactions'),
        revenue: summaryFirst('revenue'),
        employees: summaryFirst('employees'),
        software: summaryFirst('software'),
        // Only a question about wanting payroll support fills that box; having employees is not the same.
        payroll: summaryFirst('payroll'),
      },
    };
    try {
      window.sessionStorage.setItem(ASSESSMENT_STORAGE_KEY, JSON.stringify(saved));
    } catch {
      /* Private windows may refuse storage; the consultation form then starts empty. */
    }
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const open = spec.steps[step].sections.flatMap((section) => section.questions).filter((question) => question.type === 'radio' && !answers[question.id]?.length).map((question) => question.id);
    if (open.length) {
      setMissing(open);
      const question = document.getElementById(`question-${open[0]}`);
      question?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      question?.querySelector('input')?.focus({ preventScroll: true });
      return;
    }
    if (step < spec.steps.length - 1) {
      goTo(step + 1);
      return;
    }
    save();
    moved.current = true;
    setDone(true);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const current = spec.steps[step];

  return (
    <section id="assessment" className="scroll-mt-28 bg-white px-4 py-10 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-extrabold tracking-[0.16em] text-[#A16207]">BOOKKEEPING ASSESSMENT</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-4xl">{spec.heading}</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-slate-600 sm:mt-3 sm:text-base">{spec.intro}</p>
        </div>

        <div ref={top} className="mt-6 scroll-mt-28 overflow-hidden rounded-3xl border border-slate-200 shadow-sm sm:mt-10">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#111827] px-4 py-3 text-white sm:px-6">
            <p className="font-display text-xs font-extrabold uppercase tracking-[0.12em] sm:text-sm">{spec.barTitle}</p>
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#FACC15]">
              <span>{`Step ${done ? spec.steps.length : step + 1} of ${spec.steps.length}`}</span>
              <span aria-hidden="true">·</span>
              <span>{done ? spec.resultTitle : current.title}</span>
            </p>
          </div>
          <div className="flex gap-1 bg-[#111827] px-4 pb-3 sm:px-6" aria-hidden="true">
            {spec.steps.map((item, index) => <span key={item.title} className={`h-1.5 flex-1 rounded-full ${done || index <= step ? 'bg-[#FACC15]' : 'bg-white/20'}`} />)}
          </div>

          <div className="grid lg:grid-cols-[1fr_320px]">
            {done ? (
              <div className="p-4 sm:p-8" role="status">
                <div className="flex items-start gap-3">
                  <CheckCircle2 aria-hidden="true" className="h-7 w-7 shrink-0 text-emerald-600" />
                  <h3 data-step-focus tabIndex={-1} className="font-display text-xl font-extrabold outline-none sm:text-2xl">{spec.resultTitle}</h3>
                </div>
                <div className="mt-5 rounded-2xl border-2 border-[#111827] p-4 sm:p-6">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#A16207]">Suggested plan</p>
                  <p className="mt-1 font-display text-lg font-extrabold sm:text-2xl">{planName}</p>
                  <ul className="mt-3 space-y-2">
                    {(spec.planLogic[tier]?.points || []).map((point) => (
                      <li key={point} className="flex items-start gap-2 text-sm text-slate-700"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" strokeWidth={2.5} /><span>{point}</span></li>
                    ))}
                  </ul>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-slate-500">{spec.disclaimer}</p>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <Link href={contactHref({ industry, sector, service, plan: planName })} className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#111827] px-6 text-sm font-extrabold text-white hover:bg-black">Book a Consultation</Link>
                  <button type="button" onClick={() => { setDone(false); goTo(0); }} className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#111827] px-6 text-sm font-extrabold hover:bg-slate-100">Edit my answers</button>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="p-4 sm:p-8">
                {current.sections.map((section, sectionIndex) => (
                  <div key={section.title} className="border-b border-slate-100 pb-6 pt-2 first:pt-0 [&+div]:pt-6">
                    <p data-no-translate className="font-display text-sm font-extrabold text-[#A16207]">№ {String(sectionNumber(step, sectionIndex)).padStart(2, '0')}</p>
                    <h3 data-step-focus={sectionIndex === 0 ? true : undefined} tabIndex={sectionIndex === 0 ? -1 : undefined} className="mt-1 font-display text-base font-extrabold leading-snug outline-none sm:text-lg">{section.title}</h3>
                    {section.questions.map((question) => {
                      const picked = answers[question.id] || [];
                      const invalid = missing.includes(question.id);
                      const errorId = `error-${question.id}`;
                      if (question.type === 'text' || question.type === 'textarea') {
                        const shared = {
                          id: `question-${question.id}`,
                          value: picked[0] || '',
                          placeholder: question.placeholder,
                          'aria-label': question.label || section.title,
                          maxLength: 600,
                          className: 'mt-2 w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-[#111827] focus:ring-2 focus:ring-[#FACC15]',
                        };
                        return (
                          <div key={question.id} className="mt-4">
                            {question.label && <label htmlFor={shared.id} className="block text-[13px] font-bold sm:text-sm">{question.label}</label>}
                            {question.type === 'textarea'
                              ? <textarea {...shared} rows={3} onChange={(event) => setAnswer(question, event.target.value)} />
                              : <input {...shared} type="text" onChange={(event) => setAnswer(question, event.target.value)} />}
                          </div>
                        );
                      }
                      return (
                        <fieldset key={question.id} id={`question-${question.id}`} aria-describedby={invalid ? errorId : undefined} className="mt-4 scroll-mt-28">
                          <legend className={question.label ? 'text-[13px] font-bold sm:text-sm' : 'sr-only'}>{question.label || section.title}</legend>
                          <div className="mt-2 grid grid-cols-2 gap-2">
                            {(question.options || []).map((option) => {
                              const checked = picked.includes(option.label);
                              return (
                                <label key={option.label} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-semibold leading-snug transition sm:px-3.5 sm:text-sm ${checked ? 'border-[#111827] bg-[#FEF9C3]' : invalid ? 'border-rose-400' : 'border-slate-200 hover:border-[#111827]'}`}>
                                  <input
                                    type={question.type}
                                    name={question.id}
                                    value={option.label}
                                    checked={checked}
                                    onChange={(event) => setAnswer(question, option.label, event.target.checked)}
                                    className="h-4 w-4 shrink-0 accent-[#111827]"
                                  />
                                  <span className="min-w-0 [overflow-wrap:anywhere]">{option.label}</span>
                                </label>
                              );
                            })}
                          </div>
                          {invalid && <p id={errorId} role="alert" className="mt-1.5 text-xs font-bold text-rose-600">Please choose an answer.</p>}
                        </fieldset>
                      );
                    })}
                  </div>
                ))}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  {step > 0 ? (
                    <button type="button" onClick={() => goTo(step - 1)} className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-slate-300 px-5 text-sm font-bold hover:border-[#111827]"><ArrowLeft aria-hidden="true" className="h-4 w-4" /><span>Back</span></button>
                  ) : <span />}
                  <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#111827] px-6 text-sm font-extrabold text-white hover:bg-black">
                    <span>{step < spec.steps.length - 1 ? 'Next' : spec.submitLabel}</span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}

            <aside className="border-t border-slate-200 bg-[#f5f7fa] p-4 sm:p-6 lg:border-l lg:border-t-0">
              <div className="lg:sticky lg:top-28">
                <div className="mb-4 hidden lg:block">
                  <PicturePanel slug={industry} note="A business owner and a bookkeeper reviewing the assessment together" className="h-36 rounded-2xl" />
                </div>
                <h3 className="font-display text-sm font-extrabold uppercase tracking-wide">Bookkeeping Plan Recommendation</h3>
                {done ? (
                  <p className="mt-2 rounded-xl bg-[#111827] px-3 py-2.5 font-display text-base font-extrabold text-[#FACC15]">{planName}</p>
                ) : (
                  <>
                    <p className="mt-2 text-sm font-bold">No recommendation yet</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">Complete your business information to receive a suitable plan suggestion.</p>
                  </>
                )}
                <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 lg:grid-cols-1">
                  {spec.summary.map((row) => {
                    const values = summaryValues(row.key);
                    return (
                      <div key={row.key} className="border-t border-slate-200 pt-2">
                        <dt className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-slate-500">{row.label}</dt>
                        <dd className="mt-0.5 text-xs font-bold [overflow-wrap:anywhere] sm:text-sm">{values.length ? <Values values={values} /> : row.key === 'businessType' ? 'Not selected' : 'Not provided'}</dd>
                      </div>
                    );
                  })}
                  <div className="border-t border-slate-200 pt-2">
                    <dt className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-slate-500">Recommendation status</dt>
                    <dd className="mt-0.5 text-xs font-bold sm:text-sm">{done ? 'Suggestion ready' : 'Awaiting assessment'}</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
