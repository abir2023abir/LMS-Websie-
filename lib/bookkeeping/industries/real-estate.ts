import type { IndustryContent } from '@/lib/bookkeeping/types';

// Client PDF pages 28–34 (page, assessment heading and principle).
const content: IndustryContent = {
  slug: 'real-estate',
  name: 'Real Estate & Construction',
  summary: 'Understand your project costs, property income, commissions, contractor payments, and operating expenses with organized bookkeeping.',
  hero: {
    eyebrow: 'BOOKKEEPING FOR REAL ESTATE & CONSTRUCTION BUSINESSES',
    title: 'Know Where Your Property or Construction Business Stands Financially.',
    description: 'Understand your project costs, property income, commissions, contractor payments, and operating expenses with organized bookkeeping.',
    bullets: [
      'Property income and expense tracking',
      'Project cost and job tracking',
      'Commission and payment records',
      'Contractor and vendor expenses',
      'Monthly financial reporting',
    ],
    ctaLabel: 'Talk to a Bookkeeper',
    ctaNote: '30-minute consultation with a real bookkeeper. No pressure, no commitments.',
    imageNote: 'Professional real estate agent, property developer, construction site, or contractor reviewing building plans.',
  },
  intro: {
    heading: 'Who We Work With',
    tagline: 'Where Property Meets Financial Clarity',
    paragraphs: [
      'Real estate and construction businesses may operate in the same industry, but their financial activities can be very different.',
      'From property commissions and rental income to development budgets, material purchases, subcontractor payments, and project costs, each business needs organized financial records.',
      'Three business profiles, each with distinct financial characteristics and bookkeeping considerations.',
    ],
    profiles: [
      {
        title: 'Real Estate Agents & Property Professionals',
        imageNote: 'Real estate agent discussing a property transaction with clients.',
        summary: 'Built for agents, brokers, and real estate professionals managing property transactions, commissions, and recurring business costs.',
        points: ['Commission income and brokerage fee tracking', 'Closing and transaction expense records', 'Marketing and operating expenses'],
        bestFor: 'For professionals managing property sales and client transactions.',
      },
      {
        title: 'Property Management & Investment Businesses',
        imageNote: 'Property manager reviewing property maintenance records.',
        summary: 'Built for property managers, investors, and property developers managing rental income, property expenses, maintenance, and development costs.',
        points: ['Rental income and property expense organization', 'Maintenance and vendor payment records', 'Property-level income and expense summaries'],
        bestFor: 'For businesses managing rental properties, investments, and development activities.',
      },
      {
        title: 'Construction & Contracting Businesses',
        imageNote: 'Construction contractor reviewing building plans at a construction site.',
        summary: 'Built for contractors, construction companies, builders, and specialty trades managing project budgets, materials, labor, and vendor payments.',
        points: ['Project budget and job cost tracking', 'Material and supplier expense records', 'Labor and subcontractor payment records'],
        bestFor: 'For businesses handling construction projects, renovations, and contract-based work.',
      },
    ],
  },
  support: {
    eyebrow: 'What You Get',
    heading: 'The Bookkeeping Support Your Business Needs.',
    highlight: 'Your Business Needs.',
    description: 'From organizing property transactions and project expenses to preparing monthly financial reports, get structured bookkeeping support for your real estate or construction business.',
    items: [
      { title: 'Dedicated Bookkeeping Support', detail: 'A dedicated point of contact for bookkeeping questions, updates, and coordination.' },
      { title: 'Industry-Aware Financial Records', detail: 'Organize property income, project costs, contractor payments, and operating expenses.' },
      { title: 'Monthly Bookkeeping', detail: 'Maintain and review financial transactions and prepare monthly financial reports.' },
      { title: 'Year-End Financial Preparation', detail: 'Keep your business financial records organized for review by your accountant or tax professional.' },
      { title: 'Ongoing Bookkeeping Support', detail: 'Receive continued assistance with bookkeeping questions, transaction records, and reporting requirements as your business grows.' },
    ],
  },
  pricing: {
    title: 'Choose the Right Bookkeeping Plan for Your Real Estate or Construction Business.',
    description: 'Choose a plan based on your monthly transaction volume, financial accounts, reporting needs, and required level of bookkeeping support.',
  },
  principle: {
    quote: 'Plans are nothing; planning is everything.',
    author: 'Dwight D. Eisenhower',
    followUp: 'We help control project expenses and protect your business finances.',
  },
  consultation: {
    title: 'Let’s Discuss Your Real Estate or Construction Business’s Bookkeeping Needs.',
    description: 'Tell us about your business, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
  },
  assessment: 'real-estate',
};

export default content;
