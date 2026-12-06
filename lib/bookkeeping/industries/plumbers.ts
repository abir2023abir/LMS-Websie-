import type { IndustryContent } from '@/lib/bookkeeping/types';

// Client PDF pages 47–49 (page).
const content: IndustryContent = {
  slug: 'plumbers',
  name: 'Plumbing & Trade Contractors',
  summary: 'Keep your service income, materials, labor costs, subcontractor payments, and operating expenses organized with industry-specific bookkeeping support.',
  hero: {
    eyebrow: 'BOOKKEEPING FOR PLUMBING & TRADE CONTRACTORS',
    title: 'Understand What Every Plumbing Job Really Earns.',
    description: 'Keep your service income, materials, labor costs, subcontractor payments, and operating expenses organized with industry-specific bookkeeping support.',
    bullets: [
      'Match customer payments to invoices',
      'Track materials, subcontractors, and vehicle costs',
      'Review job profitability and outstanding invoices',
    ],
    ctaLabel: 'Talk to a Bookkeeper',
    ctaNote: 'Bookkeeping support built around your plumbing business.',
    imageNote: 'Professional plumber or plumbing contractor reviewing project plans, invoices, and job records.',
  },
  intro: {
    heading: 'Who We Work With',
    tagline: 'Plumbing & Trade Contractors',
    paragraphs: ['From service calls and emergency repairs to installation projects and commercial contracts, every plumbing business needs organized financial records to understand job income, operating costs, and profitability.'],
    profiles: [
      {
        title: 'Independent Plumbers & Service Businesses',
        imageNote: 'Independent plumber carrying out routine service work.',
        summary: 'Independent plumbers providing residential repairs, maintenance, leak detection, and routine service work.',
        points: ['Customer service payments', 'Plumbing materials and supply costs', 'Vehicle and operating expenses'],
        bestFor: 'For independent plumbers and small service businesses managing daily plumbing work.',
      },
      {
        title: 'Plumbing Contractors & Repair Companies',
        imageNote: 'Plumbing contractor handling a repair project.',
        summary: 'Businesses handling plumbing repairs, emergency service calls, and residential or commercial projects.',
        points: ['Job and project revenue', 'Materials and subcontractor costs', 'Operating and vehicle expenses'],
        bestFor: 'For growing plumbing contractors managing multiple service jobs and customer invoices.',
      },
      {
        title: 'Installation & Maintenance Teams',
        imageNote: 'Plumbing team working on an installation and maintenance project.',
        summary: 'Teams providing plumbing installations, commercial projects, and ongoing maintenance.',
        points: ['Installation contract income', 'Equipment and labor costs', 'Maintenance and project expenses'],
        bestFor: 'For installation and maintenance businesses with project-based financial activity.',
      },
    ],
  },
  support: {
    eyebrow: 'Your Bookkeeping Support',
    heading: 'Organized Financial Records for Plumbing Businesses.',
    highlight: 'Plumbing Businesses.',
    description: 'Get bookkeeping support that helps organize your service income, customer invoices, job costs, materials, labor expenses, and monthly financial activity.',
    items: [
      { title: 'Dedicated Bookkeeping Support', detail: 'A consistent point of contact for bookkeeping questions, updates, and agreed support.' },
      { title: 'Plumbing Industry Financial Record Organization', detail: 'Organize service income, job revenue, customer invoices, materials, labor, and operating costs.' },
      { title: 'Transaction Categorization', detail: 'Categorize service income, materials, subcontractor payments, vehicle costs, and other business expenses.' },
      { title: 'Monthly & Year-End Financial Reporting', detail: 'Review financial reports, service income, job expenses, outstanding invoices, and operating costs.' },
      { title: 'Ongoing Bookkeeping Support', detail: 'Maintain organized financial records and receive assistance with bookkeeping questions as your plumbing business grows and your needs change.' },
    ],
  },
  pricing: {
    title: 'Choose the Right Bookkeeping Plan for Your Plumbing Business.',
    description: 'Choose a plan based on your monthly transaction volume, financial accounts, reporting needs, and required level of bookkeeping support.',
  },
  principle: {
    quote: 'Untracked labor, material costs, and unpaid invoices can cause financial losses. Career Bridge.Studio helps prevent and control these losses.',
  },
  consultation: {
    title: 'Let’s Discuss Your Plumbing Business’s Bookkeeping Needs.',
    description: 'Tell us about your business, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
  },
  assessment: 'general',
};

export default content;
