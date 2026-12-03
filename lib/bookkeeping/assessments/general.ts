import type { AssessmentSpec } from '@/lib/bookkeeping/types';
import {
  ACCOUNTING_PLATFORMS,
  BUSINESS_STRUCTURES,
  EMPLOYEE_RANGES,
  REVENUE_RANGES,
  TRANSACTION_RANGES,
} from '@/lib/bookkeeping/shared';

// The four-step bookkeeping assessment (client PDF pages 63–67).
// Plan suggestion rules and disclaimer: PDF page 26.

const plain = (labels: string[]) => labels.map((label) => ({ label }));
const tiered = (labels: string[], tiers: (0 | 1 | 2 | 3)[]) => labels.map((label, index) => ({ label, tier: tiers[index] }));

export const BUSINESS_TYPES = [
  'E-commerce & Online Sales',
  'Plumbing Service',
  'Restaurant & Coffee Shop',
  'Real Estate & Construction',
  'Healthcare & Wellness',
  'Creative & Professional Services',
  'Manufacturing & Production',
  'Transportation & Logistics',
  'Other Business',
  'Lawyers and Legal Services',
  'Spa and Wellness',
  'Dry Cleaners',
];

const spec: AssessmentSpec = {
  id: 'general',
  heading: 'Find the Right Bookkeeping Plan for Your Business.',
  intro: 'Tell us about your business, transaction volume, and financial recordkeeping needs. We will use this information to understand which bookkeeping service may fit your business.',
  barTitle: 'Business Bookkeeping Assessment',
  steps: [
    {
      title: 'Your Business',
      sections: [
        {
          number: 1,
          title: 'What type of business do you operate?',
          questions: [{ id: 'business-type', label: '', type: 'radio', options: plain(BUSINESS_TYPES), summary: 'businessType' }],
        },
        {
          number: 2,
          title: 'What is your business structure?',
          questions: [
            { id: 'structure', label: '', type: 'radio', options: plain(BUSINESS_STRUCTURES) },
            { id: 'operating-history', label: 'How long has your business been operating?', type: 'radio', options: plain(['New', '1–5 years', 'More than 5 years']) },
          ],
        },
      ],
    },
    {
      title: 'Your Activity',
      sections: [
        {
          number: 3,
          title: 'How many financial transactions does your business process monthly?',
          questions: [
            { id: 'transactions', label: '', type: 'radio', options: tiered(TRANSACTION_RANGES, [0, 1, 2, 3]), summary: 'transactions' },
            { id: 'revenue', label: 'What is your approximate annual gross revenue?', type: 'radio', options: plain(REVENUE_RANGES), summary: 'revenue' },
          ],
        },
        {
          number: 4,
          title: 'How many employees or team members does your business have?',
          questions: [
            { id: 'employees', label: '', type: 'radio', options: plain(EMPLOYEE_RANGES), summary: 'employees' },
            { id: 'payroll', label: 'Do you currently have employees on payroll?', type: 'radio', options: [{ label: 'Yes', tier: 2 }, { label: 'No' }, { label: 'Planning to hire' }, { label: 'Not sure' }] },
            { id: 'workforce', label: 'What type of workforce does your business use?', type: 'text', placeholder: 'For example: full-time staff, part-time staff, or contractors' },
          ],
        },
      ],
    },
    {
      title: 'Your Systems',
      sections: [
        {
          number: 5,
          title: 'Which financial or business management platforms do you currently use?',
          questions: [
            { id: 'platforms', label: '', type: 'checkbox', options: plain(ACCOUNTING_PLATFORMS), summary: 'software' },
            { id: 'other-platforms', label: 'Are you using any other platforms to record business transactions?', type: 'text', placeholder: 'Platform name(s)' },
          ],
        },
        {
          number: 6,
          title: 'What is your current banking and payment setup?',
          questions: [
            { id: 'bank-accounts', label: 'Number of business bank accounts', type: 'radio', options: tiered(['1', '2–3', '4–5', 'More than 5'], [0, 1, 2, 3]) },
            { id: 'credit-cards', label: 'Number of business credit cards', type: 'radio', options: tiered(['None', '1', '2–3', 'More than 3'], [0, 0, 1, 2]) },
            { id: 'separate-accounts', label: 'Do you use separate business and personal bank accounts?', type: 'radio', options: plain(['Yes', 'No', 'Partially', 'Not sure']) },
          ],
        },
      ],
    },
    {
      title: 'Your Records',
      sections: [
        {
          number: 7,
          title: 'Does your business operate under any government regulations, licenses, tax requirements or industry-specific compliance rules?',
          questions: [
            {
              id: 'regulations',
              label: '',
              type: 'checkbox',
              options: plain([
                'Business Registration / Trade License',
                'Sales Tax / VAT / GST Registration',
                'Income Tax Reporting',
                'Payroll Tax / Employment Reporting',
                'Industry-specific License or Permit',
                'Financial or Regulatory Reporting',
                'Other Government Requirements',
                'Not sure',
              ]),
            },
            { id: 'special-requirements', label: 'Does your business have any special financial recordkeeping requirements?', type: 'radio', options: plain(['Yes', 'No', 'Not sure']) },
            { id: 'requirement-details', label: 'If yes, please describe', type: 'textarea' },
          ],
        },
        {
          number: 8,
          title: 'What is the current condition of your bookkeeping records?',
          questions: [
            { id: 'records-condition', label: '', type: 'radio', options: plain(['Fully up to date', 'Updated monthly', '1–3 months behind', '3–6 months behind', 'More than 6 months behind', 'Bookkeeping has not been started']) },
            { id: 'start-date', label: 'When would you like to start bookkeeping services?', type: 'radio', options: plain(['Immediately', 'Within 7 days', 'Within 30 days', 'Just exploring available options']) },
            { id: 'additional-info', label: 'Additional business information', type: 'textarea' },
          ],
        },
      ],
    },
  ],
  summary: [
    { key: 'businessType', label: 'Business type' },
    { key: 'transactions', label: 'Monthly transactions' },
    { key: 'revenue', label: 'Annual gross revenue' },
    { key: 'employees', label: 'Employee count' },
    { key: 'software', label: 'Accounting system' },
  ],
  submitLabel: 'Continue to My Bookkeeping Estimate',
  resultTitle: 'Your Bookkeeping Assessment Summary',
  planLogic: [
    { name: 'Bookkeeping Light', points: ['Up to 100 monthly transactions', 'One account', 'Straightforward bookkeeping needs'] },
    { name: 'Standard Bookkeeping', points: ['101–500 monthly transactions', 'Up to 3 accounts', 'Regular categorization'] },
    { name: 'Premium Bookkeeping + Payroll', points: ['501–1,000 monthly transactions', 'Up to 5 accounts', 'Payroll where agreed'] },
    { name: 'Custom', points: ['More than 1,000 monthly transactions', 'Multiple locations or complex needs', 'Additional reporting'] },
  ],
  disclaimer: 'This assessment provides a preliminary service recommendation, not a formal accounting, audit, tax, legal, or payroll compliance opinion. Final scope and pricing depend on a review of the business requirements.',
};

export default spec;
