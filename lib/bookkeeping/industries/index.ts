import type { IndustryContent } from '@/lib/bookkeeping/types';
import creativeAgencies from '@/lib/bookkeeping/industries/creative-agencies';
import lawFirms from '@/lib/bookkeeping/industries/law-firms';
import salons from '@/lib/bookkeeping/industries/salons';
import realEstate from '@/lib/bookkeeping/industries/real-estate';
import healthcare from '@/lib/bookkeeping/industries/healthcare';
import restaurants from '@/lib/bookkeeping/industries/restaurants';
import dryCleaners from '@/lib/bookkeeping/industries/dry-cleaners';
import spas from '@/lib/bookkeeping/industries/spas';
import plumbers from '@/lib/bookkeeping/industries/plumbers';
import ecommerce from '@/lib/bookkeeping/industries/ecommerce';
import coffeeShops from '@/lib/bookkeeping/industries/coffee-shops';
import otherIndustries from '@/lib/bookkeeping/industries/other-industries';

/** Every industry page, in the client PDF's order. */
export const industries: IndustryContent[] = [
  creativeAgencies,
  lawFirms,
  salons,
  realEstate,
  healthcare,
  restaurants,
  dryCleaners,
  spas,
  plumbers,
  ecommerce,
  coffeeShops,
  otherIndustries,
];

export function getIndustry(slug: string) {
  return industries.find((industry) => industry.slug === slug);
}
