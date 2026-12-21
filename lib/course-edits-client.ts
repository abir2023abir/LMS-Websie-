'use client';

import { useEffect, useState } from 'react';
import type { CourseEdit } from '@/lib/course-edits';
import { applyCourseEdit } from '@/lib/apply-course-edit';

export { applyCourseEdit };

let cache: Record<string, CourseEdit> | null = null;
let pending: Promise<Record<string, CourseEdit>> | null = null;

export function loadCourseEdits(force = false): Promise<Record<string, CourseEdit>> {
  if (cache && !force) return Promise.resolve(cache);
  if (pending && !force) return pending;
  pending = fetch('/api/courses/edits', { cache: 'no-store' })
    .then((res) => res.json())
    .then((data) => (cache = data?.edits || {}))
    .catch(() => (cache = cache || {}))
    .finally(() => {
      pending = null;
    });
  return pending;
}

export function useCourseEdits(version = 0) {
  const [edits, setEdits] = useState<Record<string, CourseEdit>>(cache || {});
  useEffect(() => {
    let live = true;
    loadCourseEdits(version > 0).then((next) => live && setEdits(next));
    return () => {
      live = false;
    };
  }, [version]);
  return edits;
}

/** Resize an uploaded picture in the browser so it stays small enough to store. */
export function shrinkImage(fileInput: File, maxSide = 1200, options: { quality?: number; keepTransparency?: boolean } = {}): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(fileInput);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const quality = options.quality ?? 0.82;
      if (options.keepTransparency) {
        // A cut-out picture (transparent background) would get a black box as a JPEG, so keep it as WebP.
        const withAlpha = canvas.toDataURL('image/webp', quality);
        if (withAlpha.startsWith('data:image/webp')) return resolve(withAlpha);
      }
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('This file is not a picture.'));
    };
    img.src = url;
  });
}
