import type { IndustryContent } from '@/lib/bookkeeping/types';

// Client PDF pages 44–46 (page).
const content: IndustryContent = {
  slug: 'spas',
  name: 'Spas & Wellness Studios',
  summary: 'Organize treatment revenue, prepaid packages, gift cards, retail sales, therapist commissions, and operating costs to understand your spa’s monthly performance.',
  hero: {
    eyebrow: 'BOOKKEEPING FOR SPAS & WELLNESS STUDIOS',
    title: 'Bookkeeping for Spas and Wellness Studios.',
    description: 'Organize treatment revenue, prepaid packages, gift cards, retail sales, therapist commissions, and operating costs to understand your spa’s monthly performance.',
    bullets: [
      'Reconcile booking-platform and card deposits',
      'Track packages, gift cards, and retail sales',
      'Review therapist payroll, commissions, and supply costs',
    ],
    ctaLabel: 'Talk to a Bookkeeper',
    ctaNote: '30-minute consultation with a real bookkeeper. No pressure, no commitments.',
    imageNote: 'Professional spa and wellness studio. Therapist, treatment room, wellness services.',
  },
  intro: {
    heading: 'Who We Work With',
    tagline: 'Bookkeeping Support for Different Spa Businesses',
    paragraphs: ['We support spa and wellness businesses with different service models, transaction volumes, payment arrangements, and financial recordkeeping needs.'],
    profiles: [
      {
        title: 'Independent Spa & Massage Practices',
        imageNote: 'Independent spa, massage therapist, treatment room.',
        summary: 'Independent massage therapists, small treatment studios, and owner-operated spa businesses.',
        points: ['Session and treatment income', 'Gift cards and prepaid packages', 'Treatment supplies and basic costs'],
        bestFor: 'For independent and owner-operated spa and massage practices.',
      },
      {
        title: 'Established Spa & Wellness Studios',
        imageNote: 'Established spa, beauty and wellness studio.',
        summary: 'Established spas, beauty studios, and wellness centers offering multiple services and retail.',
        points: ['Treatment and package revenue', 'Memberships and retail sales', 'Therapist wages and commissions'],
        bestFor: 'For established studios offering multiple services and retail.',
      },
      {
        title: 'Specialized & Multi-Location Wellness Business',
        imageNote: 'Multi-location or specialized wellness practice.',
        summary: 'Medical spas, aesthetic studios, and multi-location wellness practices with more complex operations.',
        points: ['Multiple service locations', 'Multiple payment and bank accounts', 'Expanded payroll and commissions'],
        bestFor: 'For specialized or multi-location practices with more complex operations.',
      },
    ],
  },
  support: {
    eyebrow: 'What You Get',
    heading: 'Bookkeeping Services Designed for Spa Businesses',
    highlight: 'Spa Businesses',
    description: 'Get organized financial records for treatment services, prepaid packages, gift cards, retail sales, therapist compensation, and operating costs.',
    items: [
      { title: 'Dedicated Bookkeeping Support', detail: 'Bookkeeping service support according to your selected plan, with an assigned contact as agreed.' },
      { title: 'Spa Financial Record Organization', detail: 'Organize treatment income, packages, gift cards, memberships, retail sales, and related financial records.' },
      { title: 'Transaction Categorization', detail: 'Categorize spa income, booking platform payouts, processor fees, refunds, supplies, and operating expenses.' },
      { title: 'Monthly & Year-End Financial Reporting', detail: 'Prepare agreed financial reports and organize year-end records for review by your tax professional. Reports may include income, expenses, profit and loss, and other agreed financial summaries.' },
      { title: 'Ongoing Bookkeeping Support', detail: 'Maintain organized records through agreed bookkeeping processes, including available booking, payment, payroll, commission, and retail expense records.' },
    ],
    note: 'Catch-up work and additional reporting may require a separate scope.',
  },
  pricing: {
    title: 'Choose the Right Bookkeeping Plan for Your Spa.',
    description: 'Choose a plan based on your monthly transaction volume, financial accounts, reporting needs, and required level of bookkeeping support.',
  },
  principle: {
    quote: 'Poor financial records and uncontrolled expenses can cause business losses. Career Bridge.Studio helps prevent and control these risks.',
  },
  consultation: {
    title: 'Let’s Discuss Your Spa’s Bookkeeping Needs.',
    description: 'Tell us about your business, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
  },
  assessment: 'general',
};

export default content;
