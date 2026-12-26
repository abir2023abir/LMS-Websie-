// The editable part of the bookkeeping section: home-page services (client PDF section 05),
// pricing plans, and the "Create a New Bookkeeping Service" form fields (PDF pages 70–72).

export const SERVICE_CATEGORIES = [
  'Budgeting & Financial Analysis',
  'Bookkeeping Services',
  'Financial Management',
  'Accounting Support',
  'Tax Services',
  'Payroll Services',
  'Financial Consulting',
  'Other Services',
];

export const SERVICE_TYPES = [
  'Standard Bookkeeping Service',
  'Dedicated Bookkeeping Service',
  'Specialized Bookkeeping Service',
  'Custom Bookkeeping Service',
];

export const SERVICE_STATUSES = ['Draft', 'Active', 'Inactive'] as const;
export type ServiceStatus = (typeof SERVICE_STATUSES)[number];

export const SERVICE_ICONS = ['chart', 'trend', 'calculator', 'person', 'document', 'wallet'] as const;
export type ServiceIcon = (typeof SERVICE_ICONS)[number];

export const INDUSTRY_AVAILABILITY = [
  'E-commerce & Online Sales',
  'Plumbing & Trade Contractors',
  'Restaurants & Coffee Shops',
  'Real Estate & Construction',
  'Healthcare & Wellness',
  'Creative & Professional Services',
  'Manufacturing & Production',
  'Transportation & Logistics',
  'Legal & Professional Practices',
  'Other Industries',
];

export const PRICING_OPTIONS = [
  'Light',
  'Standard',
  'Premium',
  'Fixed Monthly Pricing',
  'Fixed Yearly Pricing',
  'Hourly Rate Pricing',
  'Custom Quotation',
];

export type ServiceSeo = {
  title: string;
  description: string;
  keywords: string;
  canonical: string;
  index: boolean;
  /** Adds the chosen industry to the service page's title. */
  industryOverrides: boolean;
};

export type BookkeepingService = {
  id: string;
  name: string;
  code: string;
  slug: string;
  category: string;
  type: string;
  /** Card heading; the category when empty. */
  cardHeading: string;
  /** Small label on the card; the category when empty. */
  badge: string;
  shortDescription: string;
  fullDescription: string;
  features: string[];
  icon: ServiceIcon;
  /** An uploaded icon; replaces the chosen one. */
  iconImage: string;
  thumbnail: string;
  status: ServiceStatus;
  order: number;
  /** The home page tabs this service is listed under. */
  tabs: string[];
  industries: string[];
  plans: string[];
  seo: ServiceSeo;
};

export type BookkeepingPlan = {
  id: string;
  /** Which "Selected Plan" box shows this card. */
  option: 'Light' | 'Standard' | 'Premium';
  name: string;
  description: string;
  price: string;
  period: string;
  priceNote: string;
  popular: boolean;
  limits: string[];
};

export type HourlyPlan = {
  name: string;
  description: string;
  rate: string;
  rateNote: string;
  features: string[];
};

export type EditableAssessment = {
  id: 'general' | 'law-firm' | 'salon' | 'real-estate';
  heading: string;
  intro: string;
  barTitle: string;
  steps: { title: string; sections: { number?: number; title: string; questions: { id: string; label: string; type: 'radio' | 'checkbox' | 'text' | 'textarea'; options?: { label: string; tier?: 0 | 1 | 2 | 3 }[]; placeholder?: string }[] }[] }[];
  submitLabel: string;
  resultTitle: string;
  planLogic: { name: string; points: string[] }[];
  disclaimer: string;
  summary: { key: import('@/lib/bookkeeping/types').AssessmentSummaryKey; label: string }[];
};

export type BookkeepingContent = {
  /** Section 02 of the page: the pills and the line under them. */
  standards: { items: string[]; note: string };
  selectorHint: string;
  tabs: string[];
  services: BookkeepingService[];
  plans: BookkeepingPlan[];
  hourly: HourlyPlan;
  assessments: Partial<Record<'general' | 'law-firm' | 'salon' | 'real-estate', EditableAssessment>>;
  consultationDefaults: { title: string; description: string; durationMinutes: number; panelTitle: string };
  /** Industries added with "+ Add New Industry". */
  extraIndustries: string[];
};

const TABS = ['Bookkeeping + Software', 'Just Bookkeeping', 'Catch-up bookkeeping', 'Taxes'];

export function emptySeo(): ServiceSeo {
  return { title: '', description: '', keywords: '', canonical: '', index: true, industryOverrides: false };
}

function starterService(input: Pick<BookkeepingService, 'id' | 'name' | 'code' | 'slug' | 'category' | 'type' | 'shortDescription' | 'icon' | 'order'> & Partial<BookkeepingService>): BookkeepingService {
  return {
    cardHeading: '',
    badge: '',
    fullDescription: '',
    features: [],
    iconImage: '',
    thumbnail: '',
    status: 'Active',
    tabs: [...TABS],
    industries: [...INDUSTRY_AVAILABILITY],
    plans: [...PRICING_OPTIONS],
    seo: emptySeo(),
    ...input,
  };
}

export const defaultBookkeepingContent: BookkeepingContent = {
  // Client document, "02. Accounting Standards & Professional Guidance".
  standards: {
    items: ['GAAP-Aligned Bookkeeping', 'IFRS-Based Reporting', 'Accrual & Cash Basis', 'HMRC', 'IRS', 'Form 1099 & W-2 Compliance', 'UK VAT & Making Tax Digital (MTD)'],
    note: 'We follow applicable accounting standards to maintain organized financial records and prepare accurate financial reports.',
  },
  selectorHint: 'Pick the service you need to explore our services.',
  tabs: TABS,
  services: [
    starterService({ id: 'budget-preparation', name: 'Budget Preparation', code: 'CB-BOOK-001', slug: 'budget-preparation', category: 'Budgeting & Financial Analysis', type: 'Standard Bookkeeping Service', icon: 'chart', order: 1, shortDescription: 'Prepare a practical business budget with clear income and expense targets.' }),
    starterService({ id: 'budget-vs-actual-analysis', name: 'Budget vs Actual Analysis', code: 'CB-BOOK-002', slug: 'budget-vs-actual-analysis', category: 'Budgeting & Financial Analysis', type: 'Standard Bookkeeping Service', icon: 'trend', order: 2, shortDescription: 'Compare planned results with actual business performance.' }),
    starterService({ id: 'cost-analysis', name: 'Cost Analysis', code: 'CB-BOOK-003', slug: 'cost-analysis', category: 'Budgeting & Financial Analysis', type: 'Standard Bookkeeping Service', icon: 'calculator', order: 3, shortDescription: 'Review business costs and identify opportunities to improve efficiency.' }),
    starterService({
      id: 'dedicated-bookkeeping-support', name: 'Dedicated Bookkeeping Support', code: 'CB-BOOK-004', slug: 'dedicated-bookkeeping-support', category: 'Bookkeeping Services', type: 'Dedicated Bookkeeping Service', icon: 'person', order: 4,
      cardHeading: 'Dedicated Bookkeeping Support',
      badge: 'Monthly & Yearly Bookkeeping Support',
      shortDescription: 'Hire a dedicated bookkeeping professional to manage your ongoing financial records and bookkeeping needs.',
      features: ['Monthly Hiring', 'Yearly Hiring', 'Ongoing Bookkeeping Support', 'Regular Financial Record Management', 'Dedicated Professional Support'],
    }),
  ],
  plans: [
    {
      id: 'light', option: 'Light', name: 'Bookkeeping Light', description: 'Essential monthly bookkeeping for smaller businesses.', price: '$199', period: '/ month', priceNote: 'Draft price', popular: false,
      limits: ['Up to 100 transactions/month', 'Up to 2 combined bank/credit accounts', '4 reports/period', '1 review/period', 'Basic transaction categorization', 'Payroll not included'],
    },
    {
      id: 'standard', option: 'Standard', name: 'Standard Bookkeeping', description: 'Complete monthly bookkeeping and financial reporting.', price: '$399', period: '/ month', priceNote: 'Draft price', popular: true,
      limits: ['Up to 500 transactions/month', 'Up to 3 combined bank/credit accounts', '5 reports/period', '2 reviews/period', 'Regular reconciliation and monthly summaries', 'Payroll separately scoped'],
    },
    {
      id: 'premium', option: 'Premium', name: 'Premium Bookkeeping + Payroll', description: 'Expanded bookkeeping and financial reporting support for businesses with more activity.', price: '$649', period: '/ month', priceNote: 'Draft price', popular: false,
      limits: ['Up to 1,000 transactions/month', 'Up to 3 combined bank/credit accounts', 'Unlimited reports*', 'Unlimited reviews*', 'Expanded reconciliation and reporting support', 'Payroll subject to confirmed service scope'],
    },
  ],
  hourly: {
    name: 'Hourly Rate Bookkeeping',
    description: 'Flexible bookkeeping support based on your business needs and workload.',
    rate: 'Custom rate',
    rateNote: 'Pay as you go',
    features: ['Pay only for actual billable working hours', 'Customizable work scope based on your needs', 'Flexible service scheduling', 'Customer-approved service quotation'],
  },
  assessments: {},
  consultationDefaults: {
    title: 'Let’s Discuss Your Bookkeeping Needs.',
    description: 'Tell us about your practice, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
    durationMinutes: 30,
    panelTitle: 'Bookkeeping Consultation',
  },
  extraIndustries: [],
};

/** Longest uploaded thumbnail kept with the page content (a card-sized JPEG). */
export const THUMBNAIL_LIMIT = 220000;

export function slugify(value: string) {
  return value.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

const text = (value: unknown, fallback = '', max = 600) => (typeof value === 'string' ? value : fallback).slice(0, max);
const list = (value: unknown, fallback: string[]) => (Array.isArray(value) ? value.map((item) => String(item).trim()).filter(Boolean).slice(0, 60) : fallback);
const record = (value: unknown) => (value && typeof value === 'object' ? (value as Record<string, unknown>) : {});
const safeLink = (value: unknown) => {
  const link = text(value, '', 500).trim();
  return /^(https:\/\/|\/(?!\/))/.test(link) ? link : '';
};
/** A picture address, or a picture uploaded in the admin panel. */
const safeImage = (value: unknown) =>
  typeof value === 'string' && value.length <= THUMBNAIL_LIMIT && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(value) ? value : safeLink(value);

function normalizeService(value: unknown, index: number, taken: Set<string>): BookkeepingService {
  const saved = record(value);
  const seo = record(saved.seo);
  const name = text(saved.name, '', 120).trim() || `Service ${index + 1}`;
  const base = slugify(text(saved.slug)) || slugify(name) || `service-${index + 1}`;
  // "apply" belongs to an old address under /services, and every service needs its own.
  let slug = base === 'apply' ? 'apply-service' : base;
  for (let n = 2; taken.has(slug); n += 1) slug = `${base}-${n}`;
  taken.add(slug);
  const order = Number(saved.order);
  return {
    id: text(saved.id, '', 100) || slug,
    name,
    code: text(saved.code, '', 40).trim(),
    slug,
    category: text(saved.category, SERVICE_CATEGORIES[1], 120),
    type: text(saved.type, SERVICE_TYPES[0], 120),
    cardHeading: text(saved.cardHeading, '', 120).trim(),
    badge: text(saved.badge, '', 120).trim(),
    shortDescription: text(saved.shortDescription, '', 400).trim(),
    fullDescription: text(saved.fullDescription, '', 5000).trim(),
    features: list(saved.features, []),
    icon: SERVICE_ICONS.includes(saved.icon as ServiceIcon) ? (saved.icon as ServiceIcon) : 'chart',
    iconImage: safeImage(saved.iconImage),
    thumbnail: safeImage(saved.thumbnail),
    status: SERVICE_STATUSES.includes(saved.status as ServiceStatus) ? (saved.status as ServiceStatus) : 'Draft',
    order: Number.isFinite(order) ? order : index + 1,
    tabs: list(saved.tabs, []),
    industries: list(saved.industries, []),
    plans: list(saved.plans, []),
    seo: {
      title: text(seo.title, '', 160),
      description: text(seo.description, '', 320),
      keywords: text(seo.keywords, '', 320),
      canonical: safeLink(seo.canonical),
      index: seo.index !== false,
      industryOverrides: Boolean(seo.industryOverrides),
    },
  };
}

export function normalizeBookkeepingContent(value: unknown): BookkeepingContent {
  const saved = record(value);
  const defaults = defaultBookkeepingContent;
  const taken = new Set<string>();
  const hourly = record(saved.hourly);
  const consultations = record(saved.consultationDefaults);
  const standards = record(saved.standards);
  const plans = Array.isArray(saved.plans)
    ? saved.plans.slice(0, 12).map((item, index) => {
        const plan = record(item);
        const fallback = defaults.plans[index] || defaults.plans[0];
        const option = plan.option === 'Light' || plan.option === 'Standard' || plan.option === 'Premium' ? plan.option : fallback.option;
        return {
          id: text(plan.id, `plan-${index + 1}`, 80) || `plan-${index + 1}`,
          option,
          name: text(plan.name, fallback.name, 120),
          description: text(plan.description, fallback.description, 400),
          price: text(plan.price, fallback.price, 40),
          period: text(plan.period, fallback.period, 40),
          priceNote: text(plan.priceNote, fallback.priceNote, 60),
          popular: Boolean(plan.popular),
          limits: list(plan.limits, fallback.limits),
        };
      })
    : defaults.plans;

  return {
    standards: { items: [...new Set(list(standards.items, defaults.standards.items).map((item) => item.slice(0, 80)))], note: text(standards.note, defaults.standards.note, 300).trim() },
    selectorHint: text(saved.selectorHint, defaults.selectorHint, 200),
    tabs: list(saved.tabs, defaults.tabs),
    services: Array.isArray(saved.services) ? saved.services.slice(0, 60).map((item, index) => normalizeService(item, index, taken)) : defaults.services,
    plans,
    hourly: {
      name: text(hourly.name, defaults.hourly.name, 120),
      description: text(hourly.description, defaults.hourly.description, 400),
      rate: text(hourly.rate, defaults.hourly.rate, 60),
      rateNote: text(hourly.rateNote, defaults.hourly.rateNote, 60),
      features: list(hourly.features, defaults.hourly.features),
    },
    assessments: record(saved.assessments) as BookkeepingContent['assessments'],
    consultationDefaults: {
      title: text(consultations.title, defaults.consultationDefaults.title, 180),
      description: text(consultations.description, defaults.consultationDefaults.description, 800),
      durationMinutes: 30,
      panelTitle: text(consultations.panelTitle, defaults.consultationDefaults.panelTitle, 180),
    },
    extraIndustries: list(saved.extraIndustries, defaults.extraIndustries),
  };
}

/** Services visitors can see, in display order. */
export function activeServices(content: BookkeepingContent) {
  return content.services.filter((service) => service.status === 'Active').sort((a, b) => a.order - b.order);
}
