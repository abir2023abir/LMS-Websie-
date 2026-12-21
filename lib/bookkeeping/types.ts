// Content shapes for the bookkeeping industry pages (client PDF, sections 01–08).
// Every visible string is stored whole (no composing), so the Bangla dictionary can match it.

export type IndustryProfile = {
  /** Card heading, e.g. "Hair Salons & Beauty Studios". */
  title: string;
  /** What the card's picture should show (used as the picture's description). */
  imageNote: string;
  /** Photo file under /public (e.g. "/images/industries/salons-1.jpg"); the icon panel shows until it is set. */
  image?: string;
  /** The "Built for …" / "Hair salons and …" paragraph. */
  summary: string;
  /** The "Financial profile" bullet list. */
  points: string[];
  /** The closing "For …" line. */
  bestFor: string;
};

export type IndustrySupportItem = { title: string; detail: string };

export type IndustryContent = {
  /** URL part: /bookkeeping/<slug>. */
  slug: string;
  /** Short display name, e.g. "Law Firms & Legal Professionals". */
  name: string;
  /** Page <meta> description. */
  summary: string;
  hero: {
    eyebrow?: string;
    title: string;
    description: string;
    bullets: string[];
    ctaLabel: string;
    /** Small line under the button. */
    ctaNote: string;
    imageNote: string;
    /** Photo file under /public; the icon panel shows until it is set. */
    image?: string;
    /** Dry cleaners only: the PDF's hero dashboard panel (never with invented figures). */
    dashboard?: { title: string; items: string[]; note: string };
  };
  intro: {
    heading: string;
    tagline?: string;
    paragraphs: string[];
    profiles: IndustryProfile[];
  };
  support: {
    eyebrow: string;
    heading: string;
    /** The part of the heading shown in the accent colour (English only). */
    highlight?: string;
    description: string;
    items: IndustrySupportItem[];
    note?: string;
  };
  pricing: {
    /** e.g. "Choose the Right Bookkeeping Plan for Your Law Firm." */
    title: string;
    description: string;
    /** A page's own wording under a plan's name, shown while the admin keeps the standard text. */
    planDescriptions?: Partial<Record<'Light' | 'Standard' | 'Premium', string>>;
  };
  principle: {
    quote: string;
    author?: string;
    /** Our own sentence under a quoted author, e.g. "We help protect …". */
    followUp?: string;
  };
  consultation: {
    /** e.g. "Let's Discuss Your Law Firm's Bookkeeping Needs." */
    title: string;
    description: string;
    /** Heading of the booking calendar; "Business Bookkeeping Consultation" when not given. */
    panelTitle?: string;
  };
  /** Which assessment form (section 06) the page shows. */
  assessment: 'general' | 'law-firm' | 'salon' | 'real-estate';
};

/** Summary rows shown beside the assessment and in its result. */
export type AssessmentSummaryKey =
  | 'businessType'
  | 'transactions'
  | 'revenue'
  | 'accounts'
  | 'properties'
  | 'employees'
  | 'software'
  | 'payroll';

export type AssessmentOption = {
  label: string;
  /** Plan this answer points to: 0 Light, 1 Standard, 2 Premium + Payroll, 3 Custom. */
  tier?: 0 | 1 | 2 | 3;
};

export type AssessmentQuestion = {
  id: string;
  /** The question as the student reads it. May be '' when the section title already asks it. */
  label: string;
  type: 'radio' | 'checkbox' | 'text' | 'textarea';
  options?: AssessmentOption[];
  /** Placeholder for text and textarea answers. */
  placeholder?: string;
  /** The answer also fills this summary row. */
  summary?: AssessmentSummaryKey;
};

export type AssessmentSection = {
  /** Plain section number shown in the form, for example 3 or 4. */
  number?: number;
  /** e.g. "Business Overview" or "Business Structure & Operating History". */
  title: string;
  questions: AssessmentQuestion[];
};

export type AssessmentSpec = {
  id: IndustryContent['assessment'];
  heading: string;
  intro: string;
  /** Text on the left of the form's top bar, e.g. "Firm Bookkeeping Assessment". */
  barTitle: string;
  /** Exactly four steps; sections keep the PDF's order and numbering. */
  steps: { title: string; sections: AssessmentSection[] }[];
  summary: { key: AssessmentSummaryKey; label: string }[];
  submitLabel: string;
  resultTitle: string;
  /** Plan suggestion rules, index = tier (0–3). */
  planLogic: { name: string; points: string[] }[];
  disclaimer: string;
};
