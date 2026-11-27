import { STANDARD_CHIPS } from '@/lib/bookkeeping/shared';

/** Section 02: the accounting standards and frameworks. */
export default function StandardsChips({ note }: { note: string }) {
  return (
    <section className="border-b border-slate-200 bg-white px-4 py-8 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-5xl text-center">
        <p className="text-xs font-extrabold tracking-[0.16em] text-[#A16207]">ACCOUNTING STANDARDS &amp; PROFESSIONAL GUIDANCE</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">Accounting Standards &amp; Frameworks</h2>
        <ul className="mt-4 flex flex-wrap justify-center gap-1.5 sm:mt-8 sm:gap-3">
          {STANDARD_CHIPS.map((chip) => (
            <li key={chip} className="flex min-h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-[#f5f7fa] px-3 text-[11px] font-bold sm:min-h-11 sm:gap-2 sm:px-4 sm:text-sm">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#EAB308] sm:h-2 sm:w-2" />
              {chip}
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-4 max-w-2xl text-[13px] text-slate-600 sm:mt-6 sm:text-sm">{note}</p>
      </div>
    </section>
  );
}
