import FadeRotator from '@/components/ui/FadeRotator';
import type { BookkeepingContent } from '@/lib/bookkeeping-types';

/**
 * Section 02 of the bookkeeping page: the standards and rules the work follows, a few pills at a
 * time, fading from one group to the next. Edited in Admin → Bookkeeping.
 */
export default function AccountingStandards({ standards }: { standards: BookkeepingContent['standards'] }) {
  if (!standards.items.length) return null;
  return (
    <section aria-label="Accounting standards" className="border-b border-slate-200 bg-white px-4 py-6 sm:px-6 sm:py-9">
      <div className="mx-auto max-w-6xl">
        <FadeRotator
          label="Accounting standards and professional guidance"
          seconds={4}
          perView={{ base: 3, lg: 4 }}
          className="flex flex-wrap content-center items-center justify-center gap-2 sm:gap-4"
          items={standards.items.map((item) => ({
            key: item,
            node: (
              <span className="flex min-h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 text-[11px] font-extrabold uppercase tracking-wide text-[#111827] shadow-sm sm:min-h-11 sm:gap-2.5 sm:px-5 sm:text-xs">
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#EAB308]" />
                <span>{item}</span>
              </span>
            ),
          }))}
        />
        {standards.note && <p className="mx-auto mt-3 max-w-2xl text-center text-[13px] text-slate-600 sm:mt-4 sm:text-sm">{standards.note}</p>}
      </div>
    </section>
  );
}
