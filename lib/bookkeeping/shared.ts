// Text and lists shared by every bookkeeping page (client PDF). Client-safe: no server imports.

/** The bookkeeping pages' own menu: Industries instead of All Courses. */
export const BOOKKEEPING_NAV = [
  { name: 'Home', href: '/' },
  { name: 'Industries', href: '/bookkeeping#industries' },
  { name: 'Bookkeeping', href: '/bookkeeping' },
  { name: 'Contact', href: '/contact' },
];

/** Industry pages, section 02. */
export const STANDARD_CHIPS = [
  'GAAP-Aligned Bookkeeping',
  'IFRS-Based Reporting',
  'IAS Accounting Standards',
  'IFRS for SMEs',
  'US GAAP',
  'FASB Accounting Standards',
  'IASB Framework',
  'IFRIC Interpretations',
  'IPSAS',
  'GASB Standards',
  'BFRS',
  'BAS',
  'Accrual Basis',
  'Cash Basis',
];

export const STANDARDS_NOTE = 'We follow applicable accounting standards to maintain organized financial records and prepare accurate financial reports.';
/** The universal page's own wording for the same section. */
export const UNIVERSAL_STANDARDS_NOTE = 'We organize financial records using applicable accounting principles and reporting frameworks based on your business structure, location, and reporting requirements.';

/** "Select your business industry", shown after a service card's Read More. */
export const SELECTOR_INDUSTRIES: { label: string; slug: string; availability: string[] }[] = [
  { label: 'E-commerce & Online Sales', slug: 'ecommerce', availability: ['E-commerce & Online Sales'] },
  { label: 'Plumbing & Trade Contractors', slug: 'plumbers', availability: ['Plumbing & Trade Contractors'] },
  { label: 'Restaurants & Coffee Shops', slug: 'restaurants', availability: ['Restaurants & Coffee Shops'] },
  { label: 'Real Estate & Construction', slug: 'real-estate', availability: ['Real Estate & Construction'] },
  { label: 'Healthcare & Wellness', slug: 'healthcare', availability: ['Healthcare & Wellness'] },
  { label: 'Creative & Professional Services', slug: 'creative-agencies', availability: ['Creative & Professional Services'] },
  { label: 'Manufacturing & Logistics', slug: 'other-industries', availability: ['Manufacturing & Production', 'Transportation & Logistics'] },
  { label: 'Legal & Professional Practices', slug: 'law-firms', availability: ['Legal & Professional Practices'] },
  { label: 'Other Industries', slug: 'other-industries', availability: ['Other Industries'] },
];

/** Industry pages that the nine choices above do not name. */
export const MORE_INDUSTRIES: { label: string; slug: string; availability: string[] }[] = [
  { label: 'Salons & Beauty', slug: 'salons', availability: ['Other Industries'] },
  { label: 'Spas & Wellness', slug: 'spas', availability: ['Healthcare & Wellness'] },
  { label: 'Coffee Shops', slug: 'coffee-shops', availability: ['Restaurants & Coffee Shops'] },
  { label: 'Dry Cleaners & Laundry', slug: 'dry-cleaners', availability: ['Other Industries'] },
];

/**
 * A business area without a page of its own ("Manufacturing & Logistics", or one the admin added).
 * It travels with the visitor to the universal page and into the consultation request.
 */
export function chosenSector(value: unknown, slug: string, added: string[]) {
  if (typeof value !== 'string' || slug !== 'other-industries') return undefined;
  const named = SELECTOR_INDUSTRIES.filter((item) => item.slug === 'other-industries' && item.label !== 'Other Industries').map((item) => item.label);
  return [...named, ...added].includes(value) ? value : undefined;
}

export const BUSINESS_STRUCTURES = [
  'Sole Proprietorship / Sole Trader',
  'Partnership',
  'Limited Liability Company (LLC) / Private Limited Company',
  'Non-profit Organization',
  'Foundation',
  'Other',
];
export const TRANSACTION_RANGES = ['Under 100', 'Under 500', 'Under 700', 'More than 1000'];
export const REVENUE_RANGES = ['Under $50,000', 'Under $100,000', 'Under $300,000', 'Above $1 Million'];
export const EMPLOYEE_RANGES = ['1 (Owner only)', 'Under 5', 'Under 10', 'Above 10'];
export const ACCOUNTING_PLATFORMS = [
  'QuickBooks',
  'Xero',
  'Zoho Books',
  'FreshBooks',
  'Wave',
  'Excel / Google Sheets',
  'POS / Inventory Management Software',
  'Other',
  'I do not currently use any accounting software',
];
export const CONSULTATION_METHODS = ['Google Meet', 'Zoom', 'Phone Call'];
/** Meeting start times of the 30-minute bookkeeping consultation, Bangladesh Standard Time. */
export const BOOKKEEPING_TIMES = ['9:00 am', '9:30 am', '10:00 am', '10:30 am', '11:00 am', '11:30 am', '1:00 pm', '1:30 pm', '2:00 pm', '2:30 pm'];

/** Where the assessment keeps its answers until the visitor books the consultation. */
export const ASSESSMENT_STORAGE_KEY = 'cb-bookkeeping-assessment';

export type SavedAssessment = {
  industry: string;
  plan: string;
  /** "Question: answer" lines, sent with the consultation request. */
  lines: string[];
  /** Values that pre-fill the consultation details form. */
  prefill: Partial<Record<'structure' | 'transactions' | 'revenue' | 'employees' | 'software' | 'payroll', string>>;
};

export function contactHref(params: { industry?: string; sector?: string; service?: string; plan?: string; assessment?: string }) {
  const query = new URLSearchParams();
  if (params.industry) query.set('industry', params.industry);
  if (params.sector) query.set('sector', params.sector);
  if (params.service) query.set('service', params.service);
  if (params.plan) query.set('plan', params.plan);
  if (params.assessment) query.set('assessment', params.assessment);
  const text = query.toString();
  return `/contact${text ? `?${text}` : ''}#contact`;
}
