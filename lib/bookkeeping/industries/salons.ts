import type { IndustryContent } from '@/lib/bookkeeping/types';

// Client PDF pages 21–22 and 26 (page). Pricing and consultation use the shared default wording.
const content: IndustryContent = {
  slug: 'salons',
  name: 'Salons, Barbershops & Beauty Studios',
  summary: 'Understand your salon’s service revenue, retail sales, staff costs, commissions, and operating expenses with organized bookkeeping support.',
  hero: {
    eyebrow: 'BOOKKEEPING FOR SALONS, BARBERSHOPS & BEAUTY STUDIOS',
    title: 'Know How Your Salon Is Really Performing Financially.',
    description: 'Understand your salon’s service revenue, retail sales, staff costs, commissions, and operating expenses with organized bookkeeping support.',
    bullets: [
      'A dedicated bookkeeping contact',
      'Organized sales, expenses, and payment records',
      'Clearer monthly financial reports',
    ],
    ctaLabel: 'Talk to a Bookkeeper',
    ctaNote: '30-minute consultation with a real bookkeeper. No pressure, no commitments.',
    image: '/images/industries/salons-hero.jpg',
    imageNote: 'A professional salon owner or beauty professional reviewing business financial records in a modern salon setting.',
  },
  intro: {
    heading: 'Who We Work With',
    tagline: 'Salons & Beauty Businesses',
    paragraphs: ['From appointment-based services to retail product sales, every salon has different financial activities. We help organize the records behind services, staff payments, products, and day-to-day operations.'],
    profiles: [
      {
        title: 'Hair Salons & Beauty Studios',
        image: '/images/industries/salons-1.jpg',
        imageNote: 'Hair salon and beauty studio professional providing a hair service.',
        summary: 'Hair salons and beauty studios offering haircuts, coloring, styling, treatments, and other personal beauty services.',
        points: ['Hair and treatment service revenue', 'Retail haircare and beauty products', 'Stylist commissions and supply costs'],
        bestFor: 'For independent and multi-stylist salons managing appointments and retail sales.',
      },
      {
        title: 'Barbershops & Grooming Studios',
        image: '/images/industries/salons-2.jpg',
        imageNote: 'Barber providing a grooming service in a barbershop.',
        summary: 'Barber businesses and grooming studios providing haircuts, grooming services, beard care, and appointment-based services.',
        points: ['Service sales and appointment income', 'Barber wages and commission records', 'Equipment and operating expenses'],
        bestFor: 'For independent and growing barbershops managing staff, services, and costs.',
      },
      {
        title: 'Beauty & Treatment Studios',
        image: '/images/industries/salons-3.jpg',
        imageNote: 'Beauty professional providing a treatment in a beauty studio.',
        summary: 'Nail studios, lash and brow studios, skin treatment and beauty service businesses.',
        points: ['Treatment and service income', 'Beauty product and supply costs', 'Staff payments and commissions'],
        bestFor: 'For specialized beauty studios managing service and product sales.',
      },
    ],
  },
  support: {
    eyebrow: 'Your Bookkeeping Support',
    heading: 'The Bookkeeping Support Your Salon Business Needs.',
    highlight: 'Your Salon Business Needs.',
    description: 'Get organized bookkeeping support for service sales, retail products, payment deposits, staff costs, commissions, and operating expenses.',
    items: [
      { title: 'Dedicated Bookkeeping Support', detail: 'A consistent point of contact for bookkeeping questions, updates, and agreed support.' },
      { title: 'Salon Financial Record Organization', detail: 'Organize service sales, retail sales, staff payments, commissions, and operating expenses.' },
      { title: 'Transaction Categorization', detail: 'Categorize service income, product purchases, payment fees, and expenses separately.' },
      { title: 'Monthly & Year-End Financial Reporting', detail: 'Review monthly financial activity, sales, staff costs, payment fees, and operating expenses.' },
      { title: 'Ongoing Bookkeeping Support', detail: 'Maintain organized records and receive assistance with routine bookkeeping questions as your salon or studio’s needs change.' },
    ],
  },
  pricing: {
    title: 'Choose the Right Bookkeeping Plan for Your Salon.',
    description: 'Choose a plan based on your monthly transaction volume, financial accounts, reporting needs, and required level of bookkeeping support.',
  },
  principle: {
    quote: 'Poor financial records and uncontrolled expenses can cause business losses. Career Bridge.Studio helps prevent and control these risks.',
  },
  consultation: {
    title: 'Let’s Discuss Your Salon’s Bookkeeping Needs.',
    description: 'Tell us about your business, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
  },
  assessment: 'salon',
};

export default content;
