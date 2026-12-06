import type { IndustryContent } from '@/lib/bookkeeping/types';

// Client PDF pages 56–61 (page, pricing and consultation wording). Also serves consultants and freelancers.
const content: IndustryContent = {
  slug: 'other-industries',
  name: 'Other Industries',
  summary: 'Keep your business income, expenses, customer payments, supplier bills, payroll records, and operating costs organized with flexible bookkeeping support.',
  hero: {
    title: 'Understand Your Business’s Financial Position With Confidence.',
    description: 'Keep your business income, expenses, customer payments, supplier bills, payroll records, and operating costs organized with flexible bookkeeping support.',
    bullets: [
      'Organize income and expense records',
      'Track customer payments, supplier costs, and bills',
      'Maintain clear financial reports and records',
    ],
    ctaLabel: 'Talk to a Bookkeeper',
    ctaNote: '30-minute consultation with a bookkeeper. No pressure. No commitments.',
    imageNote: 'Business owners, managers, and professionals from different industries reviewing financial records and business reports.',
  },
  intro: {
    heading: 'Who We Work With',
    tagline: 'Businesses Across Different Industries',
    paragraphs: ['Every business has unique financial activities. From service providers and retail operations to independent professionals and growing organizations, organized bookkeeping helps business owners understand income, expenses, cash flow, and performance.'],
    profiles: [
      {
        title: 'Small & Local Businesses',
        imageNote: 'A local shop owner managing daily sales and customer receipts.',
        summary: 'Local shops, neighborhood businesses, independent retailers, and community-based operations.',
        points: ['Daily sales and customer receipts', 'Supplier bills and purchases', 'Operating expenses'],
        bestFor: 'For businesses managing regular sales, purchases, and operational transactions.',
      },
      {
        title: 'Service-Based Businesses',
        imageNote: 'A service provider reviewing client payments and invoices.',
        summary: 'Businesses providing client services, repairs, maintenance, consulting, or professional support.',
        points: ['Client payments and invoices', 'Project and service costs', 'Contractor and staff expenses'],
        bestFor: 'For organizations delivering ongoing services and managing client financial activity.',
      },
      {
        title: 'Independent & Growing Businesses',
        imageNote: 'A freelancer or entrepreneur reviewing income sources and operating costs.',
        summary: 'Freelancers, entrepreneurs, startups, and organizations managing different income sources and operating costs.',
        points: ['Multiple revenue sources', 'Business and operating costs', 'Growth-related spending'],
        bestFor: 'For new and established businesses needing flexible financial recordkeeping.',
      },
    ],
  },
  support: {
    eyebrow: 'Your Bookkeeping Support',
    heading: 'Organized Financial Records for Every Business.',
    highlight: 'Every Business.',
    description: 'Get bookkeeping support to organize business income, expenses, bank transactions, supplier payments, customer invoices, and financial activity according to your selected service plan.',
    items: [
      { title: 'Dedicated Bookkeeping Support', detail: 'A consistent point of contact for bookkeeping questions, updates, and agreed support.' },
      { title: 'Business Financial Record Organization', detail: 'Organize income, expenses, customer invoices, supplier payments, and bank records.' },
      { title: 'Transaction Categorization', detail: 'Categorize sales, purchases, bills, operating costs, and other business transactions.' },
      { title: 'Monthly & Year-End Financial Reporting', detail: 'Review agreed financial statements and summaries covering business income, expenses, assets, liabilities, and financial performance.' },
      { title: 'Ongoing Bookkeeping Support', detail: 'Maintain organized records and receive assistance with bookkeeping questions, reconciliations, and record updates within your agreed service scope.' },
    ],
  },
  pricing: {
    title: 'Choose the Right Bookkeeping Plan for Your Business.',
    description: 'Choose a plan based on your monthly transaction volume, financial accounts, reporting needs, and required level of bookkeeping support.',
  },
  principle: {
    quote: 'Poor financial records and uncontrolled expenses can cause business losses. Career Bridge.Studio helps prevent and control these risks.',
  },
  consultation: {
    title: 'Let’s Discuss Your Business’s Bookkeeping Needs.',
    description: 'Tell us about your business, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
  },
  assessment: 'general',
};

export default content;
