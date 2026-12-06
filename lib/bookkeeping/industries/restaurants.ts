import type { IndustryContent } from '@/lib/bookkeeping/types';

// Client PDF pages 38–40 (page).
const content: IndustryContent = {
  slug: 'restaurants',
  name: 'Restaurants & Coffee Shops',
  summary: 'Understand your daily sales, food costs, inventory, payroll, and operating expenses with organized restaurant bookkeeping.',
  hero: {
    eyebrow: 'BOOKKEEPING FOR RESTAURANTS & COFFEE SHOPS',
    title: 'Know Where Your Restaurant Stands Financially.',
    description: 'Understand your daily sales, food costs, inventory, payroll, and operating expenses with organized restaurant bookkeeping.',
    bullets: [
      'Daily sales and revenue tracking',
      'Food and beverage cost tracking',
      'Inventory and ingredient records',
      'POS and payment reconciliation',
      'Monthly profit and loss reports',
    ],
    ctaLabel: 'Talk to a Bookkeeper',
    ctaNote: '30-minute consultation with a real bookkeeper. No pressure, no commitments.',
    imageNote: 'Restaurant or coffee shop owner reviewing sales reports, POS dashboard, inventory, and business records.',
  },
  intro: {
    heading: 'Who We Work With',
    tagline: 'Where Food Service Meets Financial Clarity',
    paragraphs: [
      'Restaurants and coffee shops may look similar from the outside, but their daily operations and financial records can be very different.',
      'Three restaurant and food service business profiles, each with distinct financial characteristics and bookkeeping needs.',
    ],
    profiles: [
      {
        title: 'Restaurants & Quick Service Businesses',
        imageNote: 'Full-service restaurant owner reviewing daily sales and expenses.',
        summary: 'Built for restaurants, fast food outlets, and quick-service businesses managing daily customer sales, food costs, and restaurant operations.',
        points: ['Daily POS sales and payment reconciliation', 'Food purchases and supplier payments', 'Employee and kitchen operating expenses'],
        bestFor: 'For food service businesses managing in-store sales and restaurant operations.',
      },
      {
        title: 'Coffee Shops, Cafés & Specialty Food Shops',
        imageNote: 'Coffee shop owner reviewing POS sales and ingredient costs.',
        summary: 'Built for cafés, coffee shops, bakeries, and dessert businesses managing beverage sales, ingredient purchases, stock, and daily costs.',
        points: ['Coffee and beverage sales tracking', 'Ingredient and product cost records', 'Inventory and daily expense tracking'],
        bestFor: 'For beverage and specialty food shops with daily ingredient and stock activity.',
      },
      {
        title: 'Delivery, Catering & Multi-Location Groups',
        imageNote: 'Cloud kitchen operator checking delivery orders and kitchen expenses.',
        summary: 'Built for cloud kitchens, ghost kitchens, catering services, and restaurant groups with multiple operating locations.',
        points: ['Online order revenue and platform fees', 'Event and location-wise financial records', 'Delivery, labor, and operating costs'],
        bestFor: 'For businesses managing delivery, events, or multiple food service operations.',
      },
    ],
  },
  support: {
    eyebrow: 'What You Get',
    heading: 'The Bookkeeping Support Your Restaurant Needs.',
    highlight: 'Your Restaurant Needs.',
    description: 'From organizing daily POS transactions to tracking food costs, inventory, payroll expenses, and monthly financial reports, get structured bookkeeping support for your food service business.',
    items: [
      { title: 'Dedicated Bookkeeping Support', detail: 'A dedicated point of contact for bookkeeping questions, updates, and coordination.' },
      { title: 'Restaurant-Aware Financial Records', detail: 'Organize daily sales, food purchases, inventory, payroll, and operating costs.' },
      { title: 'Monthly Bookkeeping', detail: 'Maintain and review financial transactions and prepare monthly financial reports.' },
      { title: 'Monthly & Year-End Financial Reporting', detail: 'Prepare organized monthly financial summaries and year-end records for review by your accountant or tax professional.' },
      { title: 'Ongoing Bookkeeping Support', detail: 'Receive continued assistance with bookkeeping questions, POS records, food cost tracking, and agreed reporting requirements as your restaurant business grows.' },
    ],
  },
  pricing: {
    title: 'Choose the Right Bookkeeping Plan for Your Restaurant.',
    description: 'Choose a plan based on your monthly transaction volume, financial accounts, reporting needs, and required level of bookkeeping support.',
  },
  principle: {
    quote: 'You can make money two ways — make more or spend less.',
    author: 'John Hope Bryant',
    followUp: 'We help control restaurant expenses and protect your profits.',
  },
  consultation: {
    title: 'Let’s Discuss Your Restaurant’s Bookkeeping Needs.',
    description: 'Tell us about your business, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
  },
  assessment: 'general',
};

export default content;
