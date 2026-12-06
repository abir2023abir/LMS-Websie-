import type { IndustryContent } from '@/lib/bookkeeping/types';

// Client PDF pages 15–17 (page). Pricing and consultation use the shared default wording.
const content: IndustryContent = {
  slug: 'creative-agencies',
  name: 'Creative Agencies & Nonprofit Organizations',
  summary: 'Keep your client revenue, project costs, contractor payments, grants, donations, and operating expenses organized with industry-aware bookkeeping support.',
  hero: {
    eyebrow: 'BOOKKEEPING FOR CREATIVE & SOCIAL IMPACT ORGANIZATIONS',
    title: 'Understand Your Organization’s Financial Position With Confidence.',
    description: 'Keep your client revenue, project costs, contractor payments, grants, donations, and operating expenses organized with industry-aware bookkeeping support.',
    bullets: [
      'Organize client and project financial records',
      'Track grants, donations, and program-related income',
      'Categorize operating costs and contractor payments',
    ],
    ctaLabel: 'Talk to a Bookkeeper',
    ctaNote: '30-minute consultation with a real bookkeeper. No pressure, no commitments.',
    imageNote: 'Creative agency team, social impact organization or nonprofit professionals reviewing financial data.',
  },
  intro: {
    heading: 'Who We Work With',
    tagline: 'Creative & Social Impact Organizations',
    paragraphs: ['From client campaigns and digital services to funded programs and charitable activities, every organization needs organized financial records to understand its income, spending, and operating position.'],
    profiles: [
      {
        title: 'Creative & Branding Agencies',
        imageNote: 'Creative and branding agency team working on a client project.',
        summary: 'Agencies providing branding, design, content production, creative campaigns, and client services.',
        points: ['Client project revenue', 'Designer and contractor costs', 'Production and operating expenses'],
        bestFor: 'For independent and growing creative agencies managing multiple client projects.',
      },
      {
        title: 'Digital Marketing & Social Service Platforms',
        imageNote: 'Digital marketing and social service team managing a digital campaign.',
        summary: 'Organizations managing digital campaigns, online communities, social initiatives, and service-based digital activities.',
        points: ['Campaign and service revenue', 'Advertising and creator expenses', 'Platform and operating costs'],
        bestFor: 'For digital service providers and social impact organizations with campaign-based financial activity.',
      },
      {
        title: 'Nonprofit & Social Impact Organizations',
        imageNote: 'Nonprofit and social impact organization team reviewing a community program.',
        summary: 'Organizations supporting charitable, educational, community, and funded programs.',
        points: ['Grants and contributions', 'Program-related expenses', 'Donor and fund restrictions'],
        bestFor: 'For registered nonprofits, charities, and community-based organizations.',
      },
    ],
  },
  support: {
    eyebrow: 'Your Bookkeeping Support',
    heading: 'Organized Financial Records for Creative & Social Impact Work.',
    highlight: 'Creative & Social Impact Work.',
    description: 'Get bookkeeping support that helps organize your organization’s income, expenses, project costs, funding records, and monthly financial activity.',
    items: [
      { title: 'Dedicated Bookkeeping Support', detail: 'A consistent point of contact for bookkeeping questions, updates, and agreed support.' },
      { title: 'Industry Financial Record Organization', detail: 'Organize client revenue, project expenses, grants, donations, and operating costs.' },
      { title: 'Transaction Categorization', detail: 'Categorize income, contractor costs, advertising spend, program expenses, and other activity.' },
      { title: 'Monthly & Year-End Financial Reporting', detail: 'Review available financial reports, income, expenses, and relevant project or program financial activity.' },
      { title: 'Ongoing Bookkeeping Support', detail: 'Maintain organized financial records and receive assistance with bookkeeping questions as your organization’s needs change.' },
    ],
  },
  pricing: {
    title: 'Choose the Right Bookkeeping Plan for Your Organization.',
    description: 'Choose a plan based on your monthly transaction volume, financial accounts, reporting needs, and required level of bookkeeping support.',
  },
  principle: {
    quote: 'Beware of little expenses; a small leak will sink a great ship.',
    author: 'Benjamin Franklin',
    followUp: 'We help protect your organization from avoidable financial losses.',
  },
  consultation: {
    title: 'Let’s Discuss Your Organization’s Bookkeeping Needs.',
    description: 'Tell us about your business, bookkeeping requirements, and preferred meeting time. Our team will review your request and confirm the meeting.',
  },
  assessment: 'general',
};

export default content;
