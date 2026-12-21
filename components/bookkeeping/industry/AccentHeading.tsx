/**
 * A heading with one phrase in an accent colour. Bangla cannot be translated in pieces, so on Bangla
 * pages the whole heading is shown as one plain text instead (the split copy is hidden by the `bn` class).
 */
export default function AccentHeading({ text, highlight, accent = 'text-[#A16207]' }: { text: string; highlight?: string; accent?: string }) {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (!highlight || at < 0) return <>{text}</>;
  return (
    <>
      <span className="[.bn_&]:hidden">
        {text.slice(0, at)}
        <span className={accent}>{highlight}</span>
        {text.slice(at + highlight.length)}
      </span>
      <span className="hidden [.bn_&]:inline">{text}</span>
    </>
  );
}

/** The last words of a heading, for headings that name no phrase of their own. The first word always stays plain, so a short heading is never coloured whole. */
export function lastWords(text: string, count: number) {
  const words = text.trim().split(/\s+/);
  return words.slice(-Math.max(1, Math.min(count, words.length - 1))).join(' ');
}
