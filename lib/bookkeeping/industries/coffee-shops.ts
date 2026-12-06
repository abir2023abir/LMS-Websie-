import type { IndustryContent } from '@/lib/bookkeeping/types';

// Client PDF pages 53–55 (page). The PDF gives no pricing or consultation wording here, so those use the shared wording.
const content: IndustryContent = {
  slug: 'coffee-shops',
  name: 'Coffee Shops & Cafés',
  summary: 'Understand your café’s daily sales, beverage revenue, food sales, ingredient costs, staff expenses, and operating costs with organized bookkeeping support.',
  hero: {
    eyebrow: 'BOOKKEEPING FOR COFFEE SHOPS & CAFÉS',
    title: 'Know What Your Coffee Shop Really Earns.',
    description: 'Understand your café’s daily sales, beverage revenue, food sales, ingredient costs, staff expenses, and operating costs with organized bookkeeping support.',
    bullets: [
      'Match POS sales with card and cash deposits',
      'Organize coffee supplies and ingredient expenses',
      'Review staff costs and operating expenses',
    ],
    ctaLabel: 'Talk to a Bookkeeper',
    ctaNote: '30-minute consultation with a real bookkeeper. No pressure, no commitments.',
    imageNote: 'A coffee shop owner reviewing financial reports in a modern café environment.',
  },
  intro: {
    heading: 'Who We Work With',
    tagline: 'Coffee Shops & Café Businesses',
    paragraphs: ['From independent coffee counters to full-service cafés, every coffee business manages daily sales, supplier purchases, staff expenses, and operating costs. We help organize the financial records behind these activities.'],
    profiles: [
      {
        title: 'Independent Coffee Shops',
        imageNote: 'A small independent specialty coffee shop.',
        summary: 'Small coffee shops and specialty coffee businesses managing daily beverage sales, supplier purchases, and operating costs.',
        points: ['Daily coffee and beverage sales', 'Coffee beans, milk, and supply costs', 'POS deposits and operating expenses'],
        bestFor: 'For independent and specialty coffee businesses.',
      },
      {
        title: 'Full-Service Cafés',
        imageNote: 'A full-service café with dine-in and takeaway service.',
        summary: 'Cafés offering coffee, beverages, bakery items, food menus, and dine-in or takeaway services.',
        points: ['Beverage and food sales', 'Ingredient and food supply costs', 'Staff, rent, and utility expenses'],
        bestFor: 'For cafés serving coffee, beverages, and food.',
      },
      {
        title: 'Espresso Bars & Multi-Location Café Groups',
        imageNote: 'An espresso bar counter in a growing café business.',
        summary: 'Espresso bars, specialty coffee counters, and growing café businesses with multiple outlets.',
        points: ['Multi-location sales records', 'Staff and operating costs', 'Central and outlet expenses'],
        bestFor: 'For espresso bars and multi-location café groups.',
      },
    ],
  },
  support: {
    eyebrow: 'Your Bookkeeping Support',
    heading: 'The Bookkeeping Support Your Coffee Shop Needs.',
    highlight: 'Your Coffee Shop Needs.',
    description: 'Get organized bookkeeping support for daily sales, payment deposits, ingredient purchases, food costs, staff expenses, and operating costs.',
    items: [
      { title: 'Dedicated Bookkeeping Support', detail: 'A consistent point of contact for bookkeeping questions, updates, and agreed support.' },
      { title: 'Coffee Shop Financial Record Organization', detail: 'Organize beverage sales, food sales, supplier purchases, staff costs, and operating expenses.' },
      { title: 'Transaction Categorization', detail: 'Categorize POS sales, refunds, payment fees, ingredients, and other expenses.' },
      { title: 'Monthly & Year-End Financial Reporting', detail: 'Review sales, supplier costs, payment fees, staff expenses, and operating costs through agreed financial reports.' },
      { title: 'Ongoing Bookkeeping Support', detail: 'Maintain organized records and receive assistance with routine bookkeeping questions as your café’s needs change.' },
    ],
  },
  pricing: {
    title: 'Choose the Right Bookkeeping Plan for Your Coffee Shop.',
    description: 'Choose a plan based on your monthly transaction volume, financial accounts, reporting needs, and required level of bookkeeping support.',
  },
  principle: {
    quote: 'Cash is king.',
    author: 'Harold Geneen',
    followUp: 'We help protect your business from cash flow problems.',
  },
  consultation: {
    title: 'Let’s Discuss Your Coffee Shop’s Bookkeeping Needs.',
    description: 'Tell us about your business, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
  },
  assessment: 'general',
};

export default content;
