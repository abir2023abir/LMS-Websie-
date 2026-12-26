'use client';

import { useEffect } from 'react';

const PHONE = 768;

/**
 * Writes each column's name on its table cells, and marks a table data-cards on phones and wherever it is wider
 * than its box, so globals.css can show its rows as cards instead of a table that scrolls sideways.
 * A header cell can set data-label when its text is not a name.
 */
export default function StackTables() {
  useEffect(() => {
    let frame = 0;
    // The width each card table needs before it can be a table again. Kept, so a card table is not switched back just to measure it.
    const needs = new WeakMap<HTMLTableElement, number>();
    const boxes = new WeakSet<Element>();

    const fit = (table: HTMLTableElement) => {
      const box = table.parentElement;
      if (!box || !box.clientWidth) return;
      if (!boxes.has(box)) {
        boxes.add(box);
        resize.observe(box);
      }
      if (window.innerWidth < PHONE) {
        table.dataset.cards = '';
        return;
      }
      if (table.dataset.cards !== undefined && box.clientWidth < (needs.get(table) ?? 0)) return;
      delete table.dataset.cards;
      const style = getComputedStyle(box);
      const room = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      if (table.offsetWidth > room + 1) {
        needs.set(table, box.clientWidth + table.offsetWidth - room);
        table.dataset.cards = '';
      }
    };

    const label = () => {
      frame = 0;
      document.querySelectorAll('table').forEach((table) => {
        const headerRows = table.tHead?.rows;
        if (!headerRows?.length) return;
        // The last header row is the one that lines up with the body cells.
        const names = Array.from(headerRows[headerRows.length - 1].cells).flatMap((cell) =>
          Array<string>(cell.colSpan).fill((cell.dataset.label ?? cell.textContent ?? '').trim()),
        );
        if (!table.dataset.stack) table.dataset.stack = 'rows';
        Array.from(table.tBodies).forEach((body) => {
          Array.from(body.rows).forEach((row) => {
            let column = 0;
            Array.from(row.cells).forEach((cell) => {
              const name = cell.colSpan > 1 ? '' : names[column] ?? '';
              if (cell.dataset.label !== name) cell.dataset.label = name;
              column += cell.colSpan;
            });
          });
        });
        fit(table);
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(label);
    };

    const resize = new ResizeObserver(schedule);
    label();
    // Only text and elements are watched, so setting the attributes above does not trigger another run.
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
