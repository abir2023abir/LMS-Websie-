import type { IndustryContent } from '@/lib/bookkeeping/types';

// Client PDF pages 35–37 (page and principle).
const content: IndustryContent = {
  slug: 'healthcare',
  name: 'Healthcare',
  summary: 'Keep patient-service revenue, insurance reimbursements, payroll, equipment, and practice expenses organized without adding to your administrative burden.',
  hero: {
    eyebrow: 'BOOKKEEPING FOR HEALTHCARE PROFESSIONALS',
    title: 'Bookkeeping for Healthcare Professionals.',
    description: 'Keep patient-service revenue, insurance reimbursements, payroll, equipment, and practice expenses organized without adding to your administrative burden.',
    bullets: [
      'Reconcile patient payments and payer deposits',
      'Track provider payroll, supplies, and equipment costs',
      'Keep monthly books and year-end records organized',
    ],
    ctaLabel: 'Talk to a Bookkeeper',
    ctaNote: '30-minute consultation with a real bookkeeper. No pressure, no commitments.',
    imageNote: 'Healthcare professional reviewing financial records in a clinic.',
  },
  intro: {
    heading: 'Who We Work With',
    tagline: 'Bookkeeping Support for Different Healthcare Practices',
    paragraphs: ['We support healthcare and wellness businesses with different service models, patient payment arrangements, provider structures, and financial recordkeeping requirements.'],
    profiles: [
      {
        title: 'Independent Healthcare Professionals',
        imageNote: 'Independent medical practitioner or wellness professional.',
        summary: 'Independent doctors, therapists, consultants, and wellness providers.',
        points: ['Patient-service income', 'Direct payments and operating expenses', 'Provider and office costs'],
        bestFor: 'For independent professionals who need organized financial records.',
      },
      {
        title: 'Clinics & Specialty Practices',
        imageNote: 'Dental and outpatient clinic environment.',
        summary: 'Medical clinics, dental practices, physiotherapy centers, and specialty clinics.',
        points: ['Patient and payer payment records', 'Insurance reimbursements', 'Clinical supplies and equipment expenses'],
        bestFor: 'For practices that need organized patient-service and payer-related books.',
      },
      {
        title: 'Multi-Provider Healthcare Centers',
        imageNote: 'Multi-provider healthcare center.',
        summary: 'Larger practices, multi-provider facilities, and healthcare groups with more complex operations.',
        points: ['Multiple provider compensation', 'Multiple bank and payment accounts', 'Expanded payroll and reporting'],
        bestFor: 'For established healthcare groups needing structured financial records.',
      },
    ],
  },
  support: {
    eyebrow: 'What You Get',
    heading: 'Bookkeeping Services Designed for Healthcare Practices',
    highlight: 'Healthcare Practices',
    description: 'Get organized financial records for patient payments, payer deposits, provider compensation, medical supplies, equipment, and practice expenses.',
    items: [
      { title: 'Dedicated Bookkeeping Support', detail: 'Bookkeeping service support according to your selected plan, with an assigned contact as agreed.' },
      { title: 'Healthcare Financial Record Organization', detail: 'Organize patient service revenue, insurance reimbursements, provider expenses, and practice costs.' },
      { title: 'Transaction Categorization', detail: 'Categorize patient payments, payer deposits, refunds, processing fees, supply purchases, and operating expenses.' },
      { title: 'Monthly & Year-End Financial Reporting', detail: 'Prepare agreed financial reports and organize year-end records for review by your tax professional. Reports may include income, expenses, profit and loss, and other agreed financial summaries.' },
      { title: 'Ongoing Bookkeeping Support', detail: 'Maintain organized financial records through agreed bookkeeping processes, including available patient payment, payer, payroll, supplier, and expense records.' },
    ],
    note: 'Catch-up work and additional reporting may require a separate scope.',
  },
  pricing: {
    title: 'Choose the Right Bookkeeping Plan for Your Healthcare Practice.',
    description: 'Choose a plan based on your monthly transaction volume, financial accounts, reporting needs, and required level of bookkeeping support.',
  },
  principle: {
    quote: 'Do not save what is left after spending, but spend what is left after saving.',
    author: 'Warren Buffett',
    followUp: 'We help protect your healthcare business from financial waste.',
  },
  consultation: {
    title: 'Let’s Discuss Your Healthcare Practice’s Bookkeeping Needs.',
    description: 'Tell us about your business, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
  },
  assessment: 'general',
};

export default content;
