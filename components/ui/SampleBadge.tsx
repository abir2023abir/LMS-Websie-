/** Marks sample content, so nobody takes it for the real thing during review. */
export default function SampleBadge({ className = '' }: { className?: string }) {
  return <span className={`inline-flex items-center rounded-full bg-[#111827] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#FACC15] ring-1 ring-[#FACC15] ${className}`}>Sample</span>;
}
