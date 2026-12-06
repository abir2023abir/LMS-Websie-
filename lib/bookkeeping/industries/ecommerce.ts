import type { IndustryContent } from '@/lib/bookkeeping/types';

// Client PDF pages 50–52 (page). The PDF gives no pricing or consultation wording here, so those use the shared wording.
const content: IndustryContent = {
  slug: 'ecommerce',
  name: 'E-Commerce & Online Businesses',
  summary: 'Understand your sales, inventory, product costs, marketplace fees, and operating expenses with organized e-commerce bookkeeping.',
  hero: {
    eyebrow: 'BOOKKEEPING FOR E-COMMERCE & ONLINE BUSINESSES',
    title: 'Know Where Your Online Business Stands Financially.',
    description: 'Understand your sales, inventory, product costs, marketplace fees, and operating expenses with organized e-commerce bookkeeping.',
    bullets: [
      'Online sales and revenue tracking',
      'Inventory and product cost organization',
      'Marketplace fee and commission tracking',
      'Payment gateway reconciliation',
      'Monthly profit and loss reports',
    ],
    ctaLabel: 'Talk to a Bookkeeper',
    ctaNote: '30-minute consultation with a real bookkeeper. No pressure, no commitments.',
    imageNote: 'E-commerce business owner reviewing online orders, sales dashboard, inventory records, and financial performance.',
  },
  intro: {
    heading: 'Who We Work With',
    tagline: 'Where Online Sales Meet Financial Clarity',
    paragraphs: [
      'Every online business generates financial activity differently.',
      'We provide bookkeeping support for different types of e-commerce and online sales businesses.',
    ],
    profiles: [
      {
        title: 'Online Store Owners',
        imageNote: 'Online store owner managing website orders and product inventory.',
        summary: 'Built for independent online store owners managing website sales, customer payments, inventory, and shipping. Includes Shopify, WooCommerce, and independent websites.',
        points: ['Website sales and revenue tracking', 'Product cost and inventory records', 'Payment gateway reconciliation'],
        bestFor: 'For independent online store owners.',
      },
      {
        title: 'Marketplace Sellers',
        imageNote: 'Marketplace seller reviewing seller fees, sales, and payouts.',
        summary: 'Built for businesses selling through online marketplaces and third-party platforms. Includes Amazon, eBay, and other marketplace sellers.',
        points: ['Marketplace revenue and seller fees', 'Commission and fulfillment expenses', 'Refunds and payout reconciliation'],
        bestFor: 'For marketplace and third-party platform sellers.',
      },
      {
        title: 'Multi-Channel & DTC Businesses',
        imageNote: 'Multi-channel e-commerce business owner reviewing combined sales reports.',
        summary: 'Built for businesses operating across several online sales channels. Includes DTC brands, social commerce sellers, live sellers, and multi-platform stores.',
        points: ['Multi-channel revenue tracking', 'Advertising and customer acquisition expenses', 'Consolidated payment reconciliation'],
        bestFor: 'For multi-channel and DTC businesses.',
      },
    ],
  },
  support: {
    eyebrow: 'What You Get',
    heading: 'The Bookkeeping Support Your Online Store Needs.',
    highlight: 'Your Online Store Needs.',
    description: 'From organizing online sales and inventory costs to reconciling marketplace payouts and preparing monthly financial reports, get structured bookkeeping support for your e-commerce business.',
    items: [
      { title: 'Dedicated Bookkeeping Support', detail: 'A dedicated point of contact for bookkeeping questions, updates, and coordination.' },
      { title: 'E-Commerce-Aware Financial Records', detail: 'Organize online sales, inventory, product costs, platform fees, refunds, and settlements.' },
      { title: 'Monthly Bookkeeping', detail: 'Maintain and review financial transactions and prepare monthly financial reports.' },
      { title: 'Year-End Financial Preparation', detail: 'Keep your sales, inventory, expenses, and financial records organized for review by your accountant.' },
      { title: 'Ongoing Bookkeeping Support', detail: 'Receive continued assistance with bookkeeping questions, sales records, payment reconciliation, and agreed reporting requirements as your online business grows.' },
    ],
  },
  pricing: {
    title: 'Choose the Right Bookkeeping Plan for Your Online Business.',
    description: 'Choose a plan based on your monthly transaction volume, financial accounts, reporting needs, and required level of bookkeeping support.',
  },
  principle: {
    quote: 'Inventory errors, missed refunds, and inaccurate sales records can cause financial losses. Career Bridge.Studio helps prevent these losses.',
  },
  consultation: {
    title: 'Let’s Discuss Your Online Business’s Bookkeeping Needs.',
    description: 'Tell us about your business, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
  },
  assessment: 'general',
};

export default content;
