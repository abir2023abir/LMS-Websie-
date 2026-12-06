import type { IndustryContent } from '@/lib/bookkeeping/types';

// Client PDF pages 18–20 (page) and 62–67 (pricing, assessment and consultation wording).
const content: IndustryContent = {
  slug: 'law-firms',
  name: 'Law Firms & Legal Professionals',
  summary: 'Understand your firm’s revenue, client payments, legal expenses, and operating costs with bookkeeping designed for legal professionals.',
  hero: {
    eyebrow: 'BOOKKEEPING FOR LAW FIRMS & LEGAL PROFESSIONALS',
    title: 'Know Where Your Law Practice Stands Financially.',
    description: 'Understand your firm’s revenue, client payments, legal expenses, and operating costs with bookkeeping designed for legal professionals.',
    bullets: [
      'Legal fee and client billing record organization',
      'Organized operating expenses',
      'Clear income and expense tracking',
      'Monthly financial reporting',
      'Organized financial records',
    ],
    ctaLabel: 'Talk to a Bookkeeper',
    ctaNote: '30-minute consultation with a real bookkeeper. No pressure, no commitments.',
    imageNote: 'Attorney reviewing legal documents, working at a professional desk, or meeting with a client.',
  },
  intro: {
    heading: 'Who We Work With',
    tagline: 'Where Legal Work Meets Financial Clarity',
    paragraphs: ['Three legal practice profiles, each with distinct financial characteristics and bookkeeping considerations.'],
    profiles: [
      {
        title: 'Solo & Small-Firm Attorneys',
        imageNote: 'Solo attorney working at a desk with legal documents and a laptop.',
        summary: 'Built for solo and small-firm attorneys. Independent attorneys working with individual clients, hourly billing, and recurring office expenses.',
        points: ['Hourly billing and client fee structures', 'Client trust-account considerations, where applicable', 'Recurring office and professional costs'],
        bestFor: 'For independent legal practices with direct client relationships.',
      },
      {
        title: 'Corporate & Business Law Firms',
        imageNote: 'Corporate legal team discussing business agreements in a meeting.',
        summary: 'Built for corporate and business law firms. Firms handling business clients, ongoing legal engagements, retainers, and professional fees.',
        points: ['Retainer-based and milestone fee models', 'Corporate client and matter-based billing arrangements', 'Multiple engagements and professional operating expenses'],
        bestFor: 'For firms managing multiple corporate legal engagements.',
      },
      {
        title: 'Litigation & Contingency-Based Practices',
        imageNote: 'Litigation attorney reviewing case files and legal documents.',
        summary: 'Built for litigation and contingency-based legal practices. Practices managing complex legal matters, case-related costs, and settlement-based legal matters.',
        points: ['Case-specific expense obligations', 'Expert witness and litigation-related costs', 'Contingency fees and settlement-related financial activity'],
        bestFor: 'For practices handling complex and case-based legal engagements.',
      },
    ],
  },
  support: {
    eyebrow: 'What You Get',
    heading: 'The Bookkeeping Support Your Law Firm Needs.',
    highlight: 'Your Law Firm Needs.',
    description: 'From organizing financial transactions to preparing monthly reports, get structured bookkeeping support for your legal practice.',
    items: [
      { title: 'Dedicated Bookkeeping Support', detail: 'Get a dedicated point of contact for bookkeeping questions, updates, and coordination.' },
      { title: 'Legal Financial Record Organization', detail: 'Maintain organized records for legal fees, invoices, business expenses and agreed financial records.' },
      { title: 'Transaction Categorization', detail: 'Classify income, expenses, client payments, and other financial transactions accurately.' },
      { title: 'Monthly & Year-End Financial Reporting', detail: 'Prepare organized monthly financial summaries and year-end records for review by your accountant or tax professional.' },
      { title: 'Ongoing Bookkeeping Support', detail: 'Receive continued assistance with bookkeeping questions, financial record updates, and agreed reporting requirements as your legal practice evolves.' },
    ],
  },
  pricing: {
    title: 'Choose the Right Bookkeeping Plan for Your Law Firm.',
    description: 'Choose a plan based on your firm’s transaction volume, bookkeeping requirements, and the level of financial support you need.',
    planDescriptions: {
      Light: 'Essential support for small businesses.',
      Premium: 'Advanced bookkeeping with expanded financial management support.',
    },
  },
  principle: {
    quote: 'Poor financial records and uncontrolled expenses can cause business losses. Career Bridge.Studio helps prevent and control these risks.',
  },
  consultation: {
    title: 'Let’s Discuss Your Law Firm’s Bookkeeping Needs.',
    panelTitle: 'Law Firm Bookkeeping Consultation',
    description: 'Tell us about your practice, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
  },
  assessment: 'law-firm',
};

export default content;
