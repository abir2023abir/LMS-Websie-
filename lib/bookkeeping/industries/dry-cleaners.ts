import type { IndustryContent } from '@/lib/bookkeeping/types';

// Client PDF pages 41–43 (page). The hero dashboard never shows invented figures.
const content: IndustryContent = {
  slug: 'dry-cleaners',
  name: 'Dry Cleaners & Laundry Businesses',
  summary: 'Track counter sales, commercial accounts, supplies, utilities, equipment, and staff costs in one clear monthly bookkeeping workflow.',
  hero: {
    eyebrow: 'BOOKKEEPING FOR DRY CLEANERS & LAUNDRY BUSINESSES',
    title: 'Bookkeeping for Dry Cleaners and Laundry Businesses.',
    description: 'Track counter sales, commercial accounts, supplies, utilities, equipment, and staff costs in one clear monthly bookkeeping workflow.',
    bullets: [
      'Reconcile POS, cash, and card deposits',
      'Track cleaning supplies, utilities, and equipment costs',
      'Separate walk-in sales from recurring commercial accounts',
    ],
    ctaLabel: 'Talk to a Bookkeeper',
    ctaNote: '30-minute consultation with a real bookkeeper. No pressure, no commitments.',
    imageNote: 'Dry-cleaning and laundry business environment. Washing machines, garment care and counter service.',
    dashboard: {
      title: 'Bookkeeping for Dry Cleaners and Laundry Businesses',
      items: [
        'POS, cash, and card deposits',
        'Cleaning supplies, utilities, and equipment costs',
        'Walk-in sales and recurring commercial accounts',
      ],
      note: 'Figures appear only from the client’s authorized records.',
    },
  },
  intro: {
    heading: 'Who We Work With',
    tagline: 'Bookkeeping Support for Different Laundry Businesses',
    paragraphs: ['We support dry-cleaning and laundry businesses with different service models, customer arrangements, operating costs, and financial needs.'],
    profiles: [
      {
        title: 'Independent Dry Cleaners',
        imageNote: 'Dry-cleaning counter, garment care and garment collection.',
        summary: 'Built for independent dry cleaners handling counter sales, garment care, and garment collection.',
        points: ['Counter sales and garment services', 'Cash and card deposits', 'Cleaning supplies and equipment expenses'],
        bestFor: 'For independent operators who need organized daily sales and expense records.',
      },
      {
        title: 'Commercial Laundry Facilities',
        imageNote: 'Commercial laundry facility, customer orders and delivery.',
        summary: 'Built for laundry businesses managing customer orders, payments, and delivery.',
        points: ['Daily POS and customer payments', 'Detergent and supply purchases', 'Machine utilities and maintenance expenses'],
        bestFor: 'For laundry owners who need organized sales, expense, and monthly financial reporting.',
      },
      {
        title: 'Industrial Laundry Operations',
        imageNote: 'Industrial laundry machines and production floor.',
        summary: 'Built for industrial laundry operations with recurring commercial contracts and large-volume service billing.',
        points: ['Recurring commercial contracts', 'Large-volume service billing', 'Staff, utilities and equipment costs'],
        bestFor: 'For commercial operators who need structured records for recurring business accounts.',
      },
    ],
  },
  support: {
    eyebrow: 'What You Get',
    heading: 'Bookkeeping Services Designed for Laundry Businesses',
    highlight: 'Laundry Businesses',
    description: 'Get organized financial records for counter sales, commercial accounts, cleaning supplies, utilities, equipment, staff costs, and daily operations.',
    items: [
      { title: 'Dedicated Bookkeeping Support', detail: 'Bookkeeping service support according to your selected plan, with an assigned contact as agreed.' },
      { title: 'Laundry Financial Record Organization', detail: 'Organize counter sales, commercial accounts, supplier purchases, utility bills, and business expense records.' },
      { title: 'Transaction Categorization', detail: 'Categorize cash, card, POS, bank deposits, refunds, processing fees, supply purchases, and operating expenses.' },
      { title: 'Monthly & Year-End Financial Reporting', detail: 'Prepare agreed financial reports and organize year-end records for review by your tax professional. Reports may include income, expenses, profit and loss, and other agreed financial summaries.' },
      { title: 'Ongoing Bookkeeping Support', detail: 'Maintain organized records through agreed bookkeeping processes, including available POS, bank, supplier, payroll, and commercial invoice records as applicable to your plan.' },
    ],
    note: 'Catch-up work and additional reporting may require a separate scope.',
  },
  pricing: {
    title: 'Choose the Right Bookkeeping Plan for Your Laundry Business.',
    description: 'Choose a plan based on your monthly transaction volume, financial accounts, reporting needs, and required level of bookkeeping support.',
  },
  principle: {
    quote: 'Poor financial records and uncontrolled expenses can cause business losses. Career Bridge.Studio helps prevent and control these risks.',
  },
  consultation: {
    title: 'Let’s Discuss Your Laundry Business’s Bookkeeping Needs.',
    description: 'Tell us about your business, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
  },
  assessment: 'general',
};

export default content;
