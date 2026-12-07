import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind CSS classes intelligently.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** One US dollar shown as Bangladeshi taka. */
export const USD_TO_BDT = 120;

export function usdToBdt(usd: number): number {
  return Math.round((usd || 0) * USD_TO_BDT);
}

/** Format an amount that is already in taka. */
export function taka(bdt: number): string {
  if (!bdt) return 'Free';
  return `৳${Math.round(bdt).toLocaleString('en-BD')}`;
}

/** Convert a dollar amount and format it as taka. */
/** The name shown as a course's instructor: an account's placeholder name ("Admin", "Instructor") is never shown. */
export function instructorLabel(name?: string | null, fallback = 'Career Bridge Team'): string {
  const value = (name || '').trim();
  return !value || /^(admin|administrator|instructor|teacher)$/i.test(value) ? fallback : value;
}

export function takaFromUsd(usd: number): string {
  if (!usd) return 'Free';
  return taka(usdToBdt(usd));
}

/**
 * Format a stored dollar price as taka.
 */
export function formatPrice(price: number): string {
  return takaFromUsd(price);
}

/**
 * Format large numbers with K/M suffixes.
 */
export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return n.toString();
}

/**
 * Truncate a string to a max length.
 */
export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen).trimEnd() + '…';
}
