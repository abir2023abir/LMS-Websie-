'use client';

import { useState, type ReactNode } from 'react';

/** On phones the details open with Read More, so the cards stay short; wider screens show them. */
export default function PhoneCollapse({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className={open ? undefined : 'max-md:hidden'}>{children}</div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-2 inline-flex min-h-10 items-center justify-center text-xs font-extrabold underline underline-offset-4 md:hidden">
        <span>{open ? 'See Less' : 'Read More'}</span>
      </button>
    </>
  );
}
