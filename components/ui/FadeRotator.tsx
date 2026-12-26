'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';

/** How many items show together: phones, computers from 1024px, wide screens from 1280px. */
type PerView = { base: number; lg: number; xl?: number };

/**
 * Shows a long list a few items at a time: each group fades out while the next fades in.
 * It waits while someone points at it, reads it with the keyboard, or it is off screen; it stops
 * once someone clicks inside; and it does not run for people who ask their device for less motion.
 */
export default function FadeRotator({ items, perView, className, label, seconds = 6, dark = false }: {
  items: { key: string; node: ReactNode }[];
  perView: PerView;
  /** Layout of one group, for example a grid. */
  className: string;
  label: string;
  seconds?: number;
  dark?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(perView.xl ?? perView.lg);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const { base, lg, xl = perView.lg } = perView;

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1280px)');
    const desk = window.matchMedia('(min-width: 1024px)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const measure = () => setSize(wide.matches ? xl : desk.matches ? lg : base);
    measure();
    if (still.matches) setPlaying(false);
    wide.addEventListener('change', measure);
    desk.addEventListener('change', measure);
    const seen = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.2 });
    if (box.current) seen.observe(box.current);
    return () => { wide.removeEventListener('change', measure); desk.removeEventListener('change', measure); seen.disconnect(); };
  }, [base, lg, xl]);

  const groups: (typeof items)[] = [];
  for (let start = 0; start < items.length; start += size) groups.push(items.slice(start, start + size));
  const shown = Math.min(current, groups.length - 1);
  const running = playing && !held && onScreen && groups.length > 1;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => { if (!document.hidden) setCurrent((shown + 1) % groups.length); }, seconds * 1000);
    return () => window.clearInterval(timer);
  }, [running, shown, groups.length, seconds]);

  if (!items.length) return null;

  return (
    <div
      ref={box}
      role="group"
      aria-label={label}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false); }}
    >
      {/* All groups lie on one another, so the section keeps one height and nothing below it jumps. */}
      <div className="grid" onClick={() => setPlaying(false)}>
        {groups.map((group, index) => (
          <div
            key={index}
            inert={index !== shown}
            data-fade-group={index === shown ? 'shown' : 'hidden'}
            className={`[grid-area:1/1] min-w-0 transition-[opacity,visibility] duration-700 ease-in-out ${index === shown ? 'visible opacity-100' : 'invisible opacity-0'} ${className}`}
          >
            {group.map((item) => <div key={item.key} className="min-w-0">{item.node}</div>)}
          </div>
        ))}
      </div>
      {groups.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-1 sm:mt-6">
          {groups.map((_, index) => (
            <button key={index} type="button" onClick={() => { setCurrent(index); setPlaying(false); }} aria-label={`Show group ${index + 1} of ${groups.length}`} aria-current={index === shown} className="flex h-8 min-w-6 items-center justify-center rounded-full px-1">
              <span className={`h-2 rounded-full transition-all ${index === shown ? 'w-6 bg-[#EAB308]' : `w-2 ${dark ? 'bg-white/35' : 'bg-slate-300'}`}`} />
            </button>
          ))}
          <button type="button" onClick={() => setPlaying((on) => !on)} aria-label={playing ? 'Pause the automatic change' : 'Start the automatic change'} className={`ml-1 flex h-8 w-8 items-center justify-center rounded-full ${dark ? 'text-white hover:bg-white/10' : 'text-slate-500 hover:bg-slate-200'}`}>
            {playing ? <Pause aria-hidden="true" className="h-3.5 w-3.5" /> : <Play aria-hidden="true" className="h-3.5 w-3.5" />}
          </button>
        </div>
      )}
    </div>
  );
}
