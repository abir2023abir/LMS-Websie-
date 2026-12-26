'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Fades its content in as it comes on screen and out as it leaves. Always visible without JavaScript or with reduced motion. */
export default function FadeOnView({ children, className = '' }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(true);

  useEffect(() => {
    if (!box.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // The margin keeps content solid until only its last strip is left at the edge of the screen.
    const watcher = new IntersectionObserver(([entry]) => setShown(entry.isIntersecting), { rootMargin: '-12% 0px -12% 0px' });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);

  return <div ref={box} data-fade-view={shown ? 'in' : 'out'} className={`transition-opacity duration-700 ease-out focus-within:opacity-100 print:opacity-100 ${shown ? 'opacity-100' : 'opacity-[0.12]'} ${className}`}>{children}</div>;
}
