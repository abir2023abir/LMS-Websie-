/** The client's logo is one colour: black on light backgrounds, white (`onDark`) on dark ones. */
export default function BrandLogo({ className = 'h-10 w-auto', onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={onDark ? '/images/logo-white.png' : '/images/logo.png'} alt="Career Bridge Studio" className={`object-contain ${className}`} />
  );
}
