import type { AssessmentSpec } from '@/lib/bookkeeping/types';

// Client PDF pages 30–33 (heading, summary rows, questions 01–08) and 26 (plan logic, disclaimer).
const spec: AssessmentSpec = {
  id: 'real-estate',
  heading: 'Find the Right Bookkeeping Plan for Your Real Estate or Construction Business.',
  intro: 'Tell us about your business type, properties or projects, transaction volume, and financial recordkeeping needs. We will use this information to understand which bookkeeping service may be suitable for your business.',
  barTitle: 'Business Bookkeeping Assessment',
  steps: [
    {
      title: 'Your Business',
      sections: [
        {
          title: 'Business Overview',
          questions: [
            {
              id: 'business-type',
              label: 'What type of business do you operate?',
              type: 'radio',
              summary: 'businessType',
              options: [
                { label: 'Real Estate Agent / Broker' },
                { label: 'Property Management Company' },
                { label: 'Real Estate Investor' },
                { label: 'Property Developer' },
                { label: 'General Contractor' },
                { label: 'Construction Company' },
                { label: 'Builder / Remodeling Contractor' },
                { label: 'Subcontractor / Specialty Trade' },
                { label: 'Other Business' },
              ],
            },
          ],
        },
        {
          title: 'Business Structure & Operating History',
          questions: [
            {
              id: 'business-structure',
              label: 'What is your business structure?',
              type: 'radio',
              options: [
                { label: 'Sole Proprietorship / Sole Trader' },
                { label: 'Partnership' },
                { label: 'Limited Liability Company (LLC) / Private Limited Company' },
                { label: 'Corporation' },
                { label: 'Other' },
              ],
            },
            {
              id: 'operating-history',
              label: 'How long has your business been operating?',
              type: 'radio',
              options: [
                { label: 'Not started yet' },
                { label: 'Less than 1 year' },
                { label: '1–5 years' },
                { label: 'More than 5 years' },
              ],
            },
          ],
        },
      ],
    },
    {
      title: 'Transactions & Team',
      sections: [
        {
          title: 'Monthly Transactions & Annual Gross Revenue',
          questions: [
            {
              id: 'monthly-transactions',
              label: 'How many financial transactions does your business process monthly?',
              type: 'radio',
              summary: 'transactions',
              options: [
                { label: 'Under 100', tier: 0 },
                { label: '101–500', tier: 1 },
                { label: '501–1,000', tier: 2 },
                { label: 'More than 1,000', tier: 3 },
              ],
            },
            {
              id: 'annual-revenue',
              label: 'What is your approximate annual gross revenue?',
              type: 'radio',
              summary: 'revenue',
              options: [
                { label: 'Under $50,000' },
                { label: '$50,000–$100,000' },
                { label: '$100,001–$300,000' },
                { label: '$300,001–$500,000' },
                { label: '$500,001–$1 Million' },
                { label: 'Above $1 Million' },
              ],
            },
          ],
        },
        {
          title: 'Properties, Projects, Employees & Payroll',
          questions: [
            {
              id: 'property-project-count',
              label: 'How many properties or active projects do you manage?',
              type: 'radio',
              summary: 'properties',
              options: [
                { label: '1' },
                { label: '2–5' },
                { label: '6–10' },
                { label: '11–25' },
                { label: 'More than 25' },
                { label: 'Not applicable' },
              ],
            },
            {
              id: 'employee-count',
              label: 'How many employees or team members does your business have?',
              type: 'radio',
              summary: 'employees',
              options: [
                { label: '1 (Owner only)' },
                { label: '2–5' },
                { label: '6–10' },
                { label: '11–25' },
                { label: 'More than 25' },
              ],
            },
            {
              id: 'employees-on-payroll',
              label: 'Do you currently have employees on payroll?',
              type: 'radio',
              options: [
                { label: 'Yes', tier: 2 },
                { label: 'No', tier: 0 },
                { label: 'Planning to hire' },
                { label: 'Not sure' },
              ],
            },
            {
              id: 'workforce-type',
              label: 'What type of workforce does your business use?',
              type: 'checkbox',
              options: [
                { label: 'Full-time employees' },
                { label: 'Part-time employees' },
                { label: 'Contract workers / Freelancers' },
                { label: 'Subcontractors / Specialty Trades' },
                { label: 'Other' },
              ],
            },
          ],
        },
      ],
    },
    {
      title: 'Platforms & Banking',
      sections: [
        {
          title: 'Financial & Business Management Platforms',
          questions: [
            {
              id: 'platforms',
              label: 'Which financial or business management platforms do you currently use?',
              type: 'checkbox',
              summary: 'software',
              options: [
                { label: 'QuickBooks' },
                { label: 'Xero' },
                { label: 'Zoho Books' },
                { label: 'FreshBooks' },
                { label: 'Wave' },
                { label: 'Excel / Google Sheets' },
                { label: 'Property Management Software' },
                { label: 'Real Estate CRM / Commission Software' },
                { label: 'Construction Project Management / Job Costing Software' },
                { label: 'Other' },
                { label: 'I do not currently use any accounting software' },
              ],
            },
          ],
        },
        {
          title: 'What Is Your Current Banking and Payment Setup?',
          questions: [
            {
              id: 'bank-account-count',
              label: 'Number of business bank accounts:',
              type: 'radio',
              options: [
                { label: '1', tier: 0 },
                { label: '2–3', tier: 1 },
                { label: '4–5', tier: 2 },
                { label: 'More than 5', tier: 3 },
              ],
            },
            {
              id: 'credit-card-count',
              label: 'Number of business credit cards:',
              type: 'radio',
              options: [
                { label: 'None', tier: 0 },
                { label: '1', tier: 1 },
                { label: '2–3', tier: 1 },
                { label: 'More than 3', tier: 2 },
              ],
            },
            {
              id: 'separate-accounts',
              label: 'Do you use separate business and personal bank accounts?',
              type: 'radio',
              options: [
                { label: 'Yes' },
                { label: 'No' },
                { label: 'Partially' },
                { label: 'Not sure' },
              ],
            },
          ],
        },
      ],
    },
    {
      title: 'Activities & Service Needs',
      sections: [
        {
          title: 'Financial Activities & Recordkeeping Requirements',
          questions: [
            {
              id: 'financial-activities',
              label: 'Which financial activities apply to your business?',
              type: 'checkbox',
              options: [
                { label: 'Property sales and commission income' },
                { label: 'Rental income and tenant payments' },
                { label: 'Property management fees' },
                { label: 'Property maintenance and repair expenses' },
                { label: 'Property acquisition and development costs' },
                { label: 'Construction project income and expenses' },
                { label: 'Material purchases and supplier invoices' },
                { label: 'Labor and subcontractor payments' },
                { label: 'Equipment rental and maintenance expenses' },
                { label: 'Customer invoices and progress payments' },
                { label: 'Retainage / Retention amounts, where applicable' },
                { label: 'Escrow, security deposits, or restricted funds, where applicable' },
                { label: 'Other' },
              ],
            },
            {
              id: 'special-requirements',
              label: 'Does your business have any special financial recordkeeping requirements?',
              type: 'radio',
              options: [
                { label: 'Yes' },
                { label: 'No' },
                { label: 'Not sure' },
              ],
            },
            {
              id: 'special-requirements-details',
              label: 'If yes, please describe:',
              type: 'textarea',
            },
          ],
        },
        {
          title: 'Current Bookkeeping Condition & Service Start',
          questions: [
            {
              id: 'records-condition',
              label: 'What is the current condition of your bookkeeping records?',
              type: 'radio',
              options: [
                { label: 'Fully up to date' },
                { label: 'Updated monthly' },
                { label: '1–3 months behind' },
                { label: '3–6 months behind' },
                { label: 'More than 6 months behind' },
                { label: 'Bookkeeping has not been started' },
              ],
            },
            {
              id: 'service-start',
              label: 'When would you like to start bookkeeping services?',
              type: 'radio',
              options: [
                { label: 'Immediately' },
                { label: 'Within 7 days' },
                { label: 'Within 30 days' },
                { label: 'Just exploring available options' },
              ],
            },
            {
              id: 'additional-information',
              label: 'Additional business information:',
              type: 'textarea',
            },
          ],
        },
      ],
    },
  ],
  summary: [
    { key: 'businessType', label: 'Business Type' },
    { key: 'transactions', label: 'Monthly Transactions' },
    { key: 'revenue', label: 'Annual Gross Revenue' },
    { key: 'properties', label: 'Property / Project Count' },
    { key: 'employees', label: 'Employee Count' },
    { key: 'software', label: 'Accounting System' },
  ],
  submitLabel: 'Continue to My Bookkeeping Estimate',
  resultTitle: 'Your Bookkeeping Assessment Summary',
  planLogic: [
    {
      name: 'Bookkeeping Light',
      points: ['Up to 100 monthly transactions.', 'One operating bank/card account.', 'Straightforward bookkeeping requirements.'],
    },
    {
      name: 'Standard Bookkeeping',
      points: ['101–500 monthly transactions.', 'Up to three operating bank/card accounts.', 'Regular income and expense categorization.'],
    },
    {
      name: 'Premium Bookkeeping + Payroll',
      points: ['501–1,000 monthly transactions.', 'Up to five operating bank/card accounts.', 'Payroll support where included and agreed.'],
    },
    {
      name: 'Custom Bookkeeping',
      points: ['More than 1,000 monthly transactions.', 'Multiple business locations or complex financial structures.', 'Additional reporting and special service requirements.'],
    },
  ],
  disclaimer: 'This assessment provides a preliminary service recommendation, not a formal accounting, audit, tax, legal, or payroll compliance opinion. Final scope and pricing depend on a review of the business requirements.',
};

export default spec;
