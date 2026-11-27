import type { AssessmentSpec } from '@/lib/bookkeeping/types';
import general from '@/lib/bookkeeping/assessments/general';

// Law firm wording of the assessment (client PDF pages 63–67).
const spec: AssessmentSpec = {
  ...general,
  id: 'law-firm',
  heading: 'Find the Right Bookkeeping Plan for Your Law Firm.',
  intro: 'Tell us about your legal practice, transaction volume, and financial recordkeeping needs. We will use this information to understand which bookkeeping service may fit your firm.',
  barTitle: 'Firm Bookkeeping Assessment',
  steps: general.steps.map((step, index) => (index === 0 ? { ...step, title: 'Your Practice' } : step)),
};

export default spec;
