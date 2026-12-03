import type { AssessmentSpec, IndustryContent } from '@/lib/bookkeeping/types';
import general from '@/lib/bookkeeping/assessments/general';
import lawFirm from '@/lib/bookkeeping/assessments/law-firm';
import salon from '@/lib/bookkeeping/assessments/salon';
import realEstate from '@/lib/bookkeeping/assessments/real-estate';
import type { BookkeepingContent } from '@/lib/bookkeeping-types';

const specs: Record<IndustryContent['assessment'], AssessmentSpec> = {
  general,
  'law-firm': lawFirm,
  salon,
  'real-estate': realEstate,
};

/** The business type already ticked when the assessment opens on an industry's page. */
const PRESELECTED: Record<string, string> = {
  ecommerce: 'E-commerce & Online Sales',
  plumbers: 'Plumbing Service',
  restaurants: 'Restaurant & Coffee Shop',
  'coffee-shops': 'Restaurant & Coffee Shop',
  healthcare: 'Healthcare & Wellness',
  'creative-agencies': 'Creative & Professional Services',
  'law-firms': 'Lawyers and Legal Services',
  spas: 'Spa and Wellness',
  'dry-cleaners': 'Dry Cleaners',
};

export function assessmentFor(industry: IndustryContent, content?: BookkeepingContent) {
  const spec = content?.assessments?.[industry.assessment] || specs[industry.assessment];
  const type = PRESELECTED[industry.slug];
  const asksType = spec.steps.some((step) => step.sections.some((section) => section.questions.some((question) => question.id === 'business-type')));
  return { spec, preset: (type && asksType ? { 'business-type': [type] } : {}) as Record<string, string[]> };
}
