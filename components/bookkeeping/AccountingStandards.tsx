const standards = [
  { label: 'IFRS-Aligned', name: 'International Financial Reporting Standards' },
  { label: 'AICPA-Aligned', name: 'American Institute of CPAs' },
  { label: 'GAAP-Aligned', name: 'Generally Accepted Accounting Principles' },
  { label: 'IAS-Aligned', name: 'International Accounting Standards' },
  { label: 'FASB-Aligned', name: 'Financial Accounting Standards Board' },
];

/** The accounting standards the bookkeeping follows (client layout, section 02): one row of dotted pills. */
export default function AccountingStandards() {
  return (
    <section aria-label="Accounting standards" className="border-b border-slate-200 bg-white px-4 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-6xl">
        <ul className="flex flex-wrap justify-center gap-2 sm:gap-4">
          {standards.map((item) => (
            <li key={item.label} title={item.name} className="flex min-h-9 items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 text-[11px] font-extrabold uppercase tracking-wide text-[#111827] shadow-sm sm:min-h-11 sm:gap-2.5 sm:px-5 sm:text-xs">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#EAB308]" />
              <span>{item.label}</span>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-3 max-w-2xl text-center text-[13px] text-slate-600 sm:mt-5 sm:text-sm">We follow applicable accounting standards to maintain organized financial records and prepare accurate financial reports.</p>
      </div>
    </section>
  );
}
