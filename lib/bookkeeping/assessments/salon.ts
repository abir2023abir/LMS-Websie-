import type { AssessmentSpec } from '@/lib/bookkeeping/types';

// Client PDF pages 22–26 (heading, questions 01–08, summary rows, plan logic and disclaimer).
const spec: AssessmentSpec = {
  id: 'salon',
  heading: 'Salon & Beauty Bookkeeping Assessment',
  intro: 'Tell us about your salon or studio, its financial activity, and your bookkeeping service requirements.',
  barTitle: 'Salon Bookkeeping Assessment',
  steps: [
    {
      title: 'Your Business',
      sections: [
        {
          title: 'Select Your Business Type',
          questions: [
            {
              id: 'business-type',
              label: 'Select the type that best describes your business.',
              type: 'radio',
              summary: 'businessType',
              options: [
                { label: 'Hair Salon' },
                { label: 'Beauty Salon' },
                { label: 'Barbershop' },
                { label: 'Nail Studio' },
                { label: 'Lash & Brow Studio' },
                { label: 'Skin & Facial Studio' },
                { label: 'Hair & Beauty Spa' },
                { label: 'Independent Beauty Professional' },
                { label: 'Multi-Location Salon', tier: 3 },
                { label: 'Other' },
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
                { label: 'Sole Proprietorship' },
                { label: 'Partnership' },
                { label: 'Limited Liability Company (LLC)' },
                { label: 'Corporation' },
                { label: 'Other' },
              ],
            },
            {
              id: 'operating-history',
              label: 'How long has your salon or studio been operating?',
              type: 'radio',
              options: [
                { label: 'Less than 1 year' },
                { label: '1–3 years' },
                { label: '3–5 years' },
                { label: 'More than 5 years' },
              ],
            },
            {
              id: 'location-count',
              label: 'How many business locations do you operate?',
              type: 'radio',
              options: [
                { label: 'One location' },
                { label: '2–3 locations', tier: 3 },
                { label: '4–5 locations', tier: 3 },
                { label: 'More than 5 locations', tier: 3 },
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
              label: 'Estimated Monthly Transactions:',
              type: 'radio',
              summary: 'transactions',
              options: [
                { label: '1–100', tier: 0 },
                { label: '101–250', tier: 1 },
                { label: '251–500', tier: 1 },
                { label: '501–1,000', tier: 2 },
                { label: 'More than 1,000', tier: 3 },
                { label: 'Not Sure' },
              ],
            },
            {
              id: 'annual-revenue',
              label: 'Estimated Annual Gross Revenue:',
              type: 'radio',
              summary: 'revenue',
              options: [
                { label: 'Below $50,000' },
                { label: '$50,000–$100,000' },
                { label: '$100,001–$250,000' },
                { label: '$250,001–$500,000' },
                { label: '$500,001–$1 Million' },
                { label: 'Above $1 Million' },
                { label: 'Not Sure' },
              ],
            },
            {
              id: 'revenue-sources',
              label: 'Main Sources of Business Revenue:',
              type: 'checkbox',
              options: [
                { label: 'Haircut & Styling Services' },
                { label: 'Hair Coloring & Treatment Services' },
                { label: 'Beauty & Grooming Services' },
                { label: 'Nail, Lash & Brow Services' },
                { label: 'Spa & Facial Treatments' },
                { label: 'Retail Beauty / Haircare Products' },
                { label: 'Packages / Memberships' },
                { label: 'Other' },
              ],
            },
          ],
        },
        {
          title: 'Employees, Staff & Payroll',
          questions: [
            {
              id: 'employee-count',
              label: 'How many employees or regular team members do you have?',
              type: 'radio',
              summary: 'employees',
              options: [
                { label: '1–5' },
                { label: '6–10' },
                { label: '11–25' },
                { label: '26–50' },
                { label: '50+' },
              ],
            },
            {
              id: 'staff-arrangements',
              label: 'What types of staff arrangements do you use?',
              type: 'checkbox',
              options: [
                { label: 'Salaried Employees' },
                { label: 'Hourly Employees' },
                { label: 'Commission-Based Staff' },
                { label: 'Independent Contractors' },
                { label: 'Chair / Booth Renters' },
                { label: 'Freelance Beauty Professionals' },
                { label: 'Mixed Staff Structure' },
                { label: 'Other' },
              ],
            },
            {
              id: 'staff-commissions',
              label: 'Do you pay staff commissions or performance-based compensation?',
              type: 'radio',
              options: [
                { label: 'Yes' },
                { label: 'No' },
                { label: 'Not Sure' },
              ],
            },
            {
              id: 'tip-records',
              label: 'Do you maintain records of customer tips?',
              type: 'radio',
              options: [
                { label: 'Yes' },
                { label: 'No' },
                { label: 'Not Sure' },
              ],
            },
            {
              id: 'payroll-support',
              label: 'Do you require payroll processing support?',
              type: 'radio',
              summary: 'payroll',
              options: [
                { label: 'Yes', tier: 2 },
                { label: 'No', tier: 0 },
                { label: 'Not Sure' },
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
          title: 'Accounting & Business Management Platforms',
          questions: [
            {
              id: 'accounting-software',
              label: 'Which accounting software do you currently use?',
              type: 'radio',
              summary: 'software',
              options: [
                { label: 'QuickBooks' },
                { label: 'Xero' },
                { label: 'FreshBooks' },
                { label: 'Wave' },
                { label: 'Zoho Books' },
                { label: 'Excel / Google Sheets' },
                { label: 'Other' },
                { label: 'No Accounting Software' },
              ],
            },
            {
              id: 'appointment-platforms',
              label: 'Which salon or appointment management platforms do you use?',
              type: 'checkbox',
              options: [
                { label: 'Square Appointments' },
                { label: 'Fresha' },
                { label: 'Vagaro' },
                { label: 'Booksy' },
                { label: 'Mindbody' },
                { label: 'Boulevard' },
                { label: 'Other' },
                { label: 'No Appointment Software' },
              ],
            },
            {
              id: 'pos-system',
              label: 'Do you use a POS or payment processing system?',
              type: 'radio',
              options: [
                { label: 'Yes' },
                { label: 'No' },
                { label: 'Not Sure' },
              ],
            },
            {
              id: 'platform-names',
              label: 'Platform Names:',
              type: 'text',
            },
          ],
        },
        {
          title: 'Bank Accounts, Payment Methods & Financial Separation',
          questions: [
            {
              id: 'bank-account-count',
              label: 'How many operating bank accounts do you use?',
              type: 'radio',
              summary: 'accounts',
              options: [
                { label: '1', tier: 0 },
                { label: '2–3', tier: 1 },
                { label: '4–5', tier: 2 },
                { label: 'More than 5', tier: 3 },
              ],
            },
            {
              id: 'payment-methods',
              label: 'Which payment methods do you accept?',
              type: 'checkbox',
              options: [
                { label: 'Cash' },
                { label: 'Credit / Debit Card' },
                { label: 'Bank Transfer' },
                { label: 'Digital Wallet' },
                { label: 'Online Payment Gateway' },
                { label: 'Other' },
              ],
            },
            {
              id: 'card-payouts',
              label: 'Do you receive card payouts from a payment processor?',
              type: 'radio',
              options: [
                { label: 'Yes' },
                { label: 'No' },
                { label: 'Not Sure' },
              ],
            },
            {
              id: 'separate-accounts',
              label: 'Do you maintain separate business and personal accounts?',
              type: 'radio',
              options: [
                { label: 'Yes' },
                { label: 'No' },
                { label: 'Partially' },
                { label: 'Not Sure' },
              ],
            },
            {
              id: 'separate-sales-records',
              label: 'Are tips, refunds, discounts, and payment processing fees recorded separately from service sales?',
              type: 'radio',
              options: [
                { label: 'Yes' },
                { label: 'No' },
                { label: 'Partially' },
                { label: 'Not Sure' },
              ],
            },
          ],
        },
      ],
    },
    {
      title: 'Records & Service Needs',
      sections: [
        {
          title: 'Regulatory, Licensing & Industry-Specific Financial Records',
          questions: [
            {
              id: 'applicable-records',
              label: 'Which records or requirements apply to your business?',
              type: 'checkbox',
              options: [
                { label: 'Business Registration' },
                { label: 'Salon / Barber / Cosmetology Licenses' },
                { label: 'Local Business Permits' },
                { label: 'Employee and Payroll Records' },
                { label: 'Contractor Payment Records' },
                { label: 'Chair / Booth Rental Agreements' },
                { label: 'Product Purchase and Supplier Records' },
                { label: 'Equipment Purchase and Maintenance Records' },
                { label: 'Sales Tax Records, where applicable' },
                { label: 'Other' },
              ],
            },
            {
              id: 'reporting-requirements',
              label: 'Do you have any specific reporting or regulatory requirements?',
              type: 'radio',
              options: [
                { label: 'Yes' },
                { label: 'No' },
                { label: 'Not Sure' },
              ],
            },
            {
              id: 'reporting-requirements-details',
              label: 'Please describe the relevant requirements:',
              type: 'textarea',
            },
          ],
        },
        {
          title: 'Current Bookkeeping Condition & Service Requirements',
          questions: [
            {
              id: 'bookkeeping-condition',
              label: 'What is the current condition of your bookkeeping?',
              type: 'checkbox',
              options: [
                { label: 'Records are up to date' },
                { label: 'Some transactions are not categorized' },
                { label: 'Several months of bookkeeping are pending' },
                { label: 'Payment deposits need reconciliation' },
                { label: 'Records need cleanup' },
                { label: 'Starting a new salon or studio' },
                { label: 'Not Sure' },
              ],
            },
            {
              id: 'service-start',
              label: 'When would you like bookkeeping support to begin?',
              type: 'radio',
              options: [
                { label: 'Immediately' },
                { label: 'Within 30 days' },
                { label: 'Within 60 days' },
                { label: 'Just exploring options' },
              ],
            },
            {
              id: 'additional-support',
              label: 'What additional bookkeeping support do you need?',
              type: 'checkbox',
              options: [
                { label: 'Service Sales Tracking' },
                { label: 'Retail Product Sales Categorization' },
                { label: 'Payment Deposit Reconciliation' },
                { label: 'Staff Wage & Commission Records' },
                { label: 'Tips and Payment Fee Records' },
                { label: 'Product and Supply Expense Records' },
                { label: 'Monthly Financial Reports' },
                { label: 'Year-End Record Preparation' },
                { label: 'Catch-Up Bookkeeping' },
                { label: 'Other' },
              ],
            },
            {
              id: 'additional-information',
              label: 'Additional Information:',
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
    { key: 'revenue', label: 'Annual Revenue' },
    { key: 'employees', label: 'Employees' },
    { key: 'accounts', label: 'Operating Accounts' },
    { key: 'software', label: 'Accounting Platform' },
    { key: 'payroll', label: 'Payroll Requirements' },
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
      points: ['101–500 monthly transactions.', 'Up to three operating bank/card accounts.', 'Regular service, retail, and expense categorization.'],
    },
    {
      name: 'Premium Bookkeeping + Payroll',
      points: ['501–1,000 monthly transactions.', 'Up to five operating bank/card accounts.', 'Payroll support where included and agreed.'],
    },
    {
      name: 'Custom Bookkeeping',
      points: ['More than 1,000 monthly transactions.', 'Multiple salon locations or complex financial structures.', 'Additional reporting and special service requirements.'],
    },
  ],
  disclaimer: 'This assessment provides a preliminary service recommendation, not a formal accounting, audit, tax, legal, or payroll compliance opinion. Final scope and pricing depend on a review of the business requirements.',
};

export default spec;
