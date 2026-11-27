// Bangla for every bookkeeping page. Shared wording comes last so it is the same on all of them.
import coffeeShops from './coffee-shops';
import creativeAgencies from './creative-agencies';
import dryCleaners from './dry-cleaners';
import ecommerce from './ecommerce';
import healthcare from './healthcare';
import lawFirms from './law-firms';
import otherIndustries from './other-industries';
import plumbers from './plumbers';
import realEstate from './real-estate';
import realEstateAssessment from './real-estate-assessment';
import restaurants from './restaurants';
import salonAssessment from './salon-assessment';
import salons from './salons';
import shared from './shared';
import spas from './spas';

const bookkeeping: Record<string, string> = Object.assign(
  {},
  creativeAgencies, salons, salonAssessment, realEstate, realEstateAssessment, healthcare, restaurants,
  dryCleaners, spas, plumbers, ecommerce, coffeeShops, otherIndustries, lawFirms, shared,
);

// Bare numbers stay as they are, so calendar days and step numbers are never rewritten.
for (const key of Object.keys(bookkeeping)) if (/^[\d\s.,]+$/.test(key)) delete bookkeeping[key];

export default bookkeeping;
