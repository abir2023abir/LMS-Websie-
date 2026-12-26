'use client';

import { useState } from 'react';
import {
  BarChart3, BookOpen, Briefcase, CalendarDays, CalendarClock, ExternalLink, FlaskConical, Home, Inbox, Info, MessageSquareQuote, Trophy, type LucideIcon,
} from 'lucide-react';
import OrientationProgrammesManager from './OrientationProgrammesManager';
import HeroesEditor from './cms/HeroesEditor';
import ServiceSectionEditor from './cms/ServiceSectionEditor';
import SampleContentSwitch from './cms/SampleContentSwitch';
import AboutEditor from './cms/AboutEditor';
import SuccessStoriesEditor from './cms/SuccessStoriesEditor';
import BlogEditor from './cms/BlogEditor';
import EnquiriesEditor from './cms/EnquiriesEditor';
import ReviewsEditor from './cms/ReviewsEditor';
import BookkeepingPageEditor from './BookkeepingPageEditor';
import ContactBookingEditor from './ContactBookingEditor';

type Section = { id: string; name: string; icon: LucideIcon; description: string; preview?: string };

const groups: { label: string; sections: Section[] }[] = [
  {
    label: 'All pages',
    sections: [
      { id: 'hero', name: 'Hero sections', icon: Home, description: 'The top of every page: title, text, buttons, links and picture.' },
      { id: 'samples', name: 'Sample content', icon: FlaskConical, description: 'Fills empty parts with labelled samples while the site is being reviewed.' },
    ],
  },
  {
    label: 'Home page',
    sections: [
      { id: 'about', name: 'About', icon: Info, description: 'The "A Better Learning Journey" section with its four cards.', preview: '/' },
      { id: 'services', name: 'Services', icon: Briefcase, description: 'Title, description, picture and the list of services.', preview: '/#services' },
      { id: 'stories', name: 'Videos & Stories', icon: Trophy, description: 'Success Stories (home page) and Business Insights videos (bookkeeping page).', preview: '/' },
      { id: 'reviews', name: 'Reviews', icon: MessageSquareQuote, description: 'Verified learner reviews for "Student Reviews". The section stays hidden until you publish one.', preview: '/' },
    ],
  },
  {
    label: 'Pages',
    sections: [
      { id: 'contact-booking', name: 'Contact & Booking', icon: CalendarClock, description: 'Consultation booking form text, days and time slots.', preview: '/contact' },
    ],
  },
  {
    label: 'More',
    sections: [
      { id: 'enquiries', name: 'Enquiries', icon: Inbox, description: 'Messages sent from the website contact form.' },
    ],
  },
];

const allSections = groups.flatMap((group) => group.sections);

// Program, Bookkeeping and Blog have their own entries in the admin menu (client layout), so they
// are edited from there instead of from this list.
const ownTabSections: Record<'program' | 'bookkeeping' | 'blog', Section> = {
  program: { id: 'orientation', name: 'Program', icon: CalendarDays, description: 'Orientation sessions and workshops. Shown only when one is scheduled.', preview: '/' },
  bookkeeping: { id: 'bookkeeping', name: 'Bookkeeping', icon: BarChart3, description: 'Bookkeeping services, industries, plans, prices and SEO.', preview: '/bookkeeping' },
  blog: { id: 'blog', name: 'Blog', icon: BookOpen, description: 'Articles for "Latest from LMS" on the home and bookkeeping pages. The 20 newest are shown.', preview: '/' },
};

/** One website section as a full admin page: Program, Bookkeeping or Blog. */
export function CmsSectionPage({ section: key }: { section: keyof typeof ownTabSections }) {
  const section = ownTabSections[key];
  const Icon = section.icon;
  return (
    <section className="min-w-0 rounded-3xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF9C3] text-[#A16207]"><Icon className="h-5 w-5" /></span>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-extrabold text-slate-900">{section.name}</h2>
            <p className="text-sm text-slate-500">{section.description}</p>
          </div>
        </div>
        {section.preview && (
          <a href={section.preview} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-slate-900 hover:text-slate-900">
            View on site<ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </header>
      <div className="p-5 sm:p-6">
        {key === 'program' && <OrientationProgrammesManager />}
        {key === 'bookkeeping' && <BookkeepingPageEditor />}
        {key === 'blog' && <BlogEditor />}
      </div>
    </section>
  );
}

export default function LandingPageCMS() {
  const [activeSection, setActiveSection] = useState('hero');
  const current = allSections.find((section) => section.id === activeSection) || allSections[0];
  const CurrentIcon = current.icon;

  return (
    <div className="grid min-w-0 gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      {/* ── Section menu: column on desktop, scrollable chips on phones ── */}
      <nav aria-label="Website sections" className="min-w-0 lg:sticky lg:top-20 lg:self-start">
        <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
          {allSections.map((section) => {
            const Icon = section.icon;
            const active = section.id === activeSection;
            return (
              <button key={section.id} type="button" onClick={() => setActiveSection(section.id)} className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold ${active ? 'border-[#FACC15] bg-[#FACC15] text-[#111827]' : 'border-slate-200 bg-white text-slate-600'}`}>
                <Icon className="h-3.5 w-3.5" />{section.name}
              </button>
            );
          })}
        </div>

        <div className="hidden space-y-5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:block">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">{group.label}</p>
              <div className="space-y-0.5">
                {group.sections.map((section) => {
                  const Icon = section.icon;
                  const active = section.id === activeSection;
                  return (
                    <button key={section.id} type="button" onClick={() => setActiveSection(section.id)} aria-current={active ? 'page' : undefined} className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${active ? 'bg-[#FACC15] text-[#111827]' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{section.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* ── Editor ── */}
      <section className="min-w-0 rounded-3xl border border-slate-200 bg-white shadow-sm">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF9C3] text-[#A16207]"><CurrentIcon className="h-5 w-5" /></span>
            <div className="min-w-0">
              <h2 className="font-display text-lg font-extrabold text-slate-900">{current.name}</h2>
              <p className="text-sm text-slate-500">{current.description}</p>
            </div>
          </div>
          {current.preview && (
            <a href={current.preview} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-slate-900 hover:text-slate-900">
              View on site<ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </header>
        <div className="p-5 sm:p-6">
          {activeSection === 'hero' && <HeroesEditor />}
          {activeSection === 'samples' && <SampleContentSwitch />}
          {activeSection === 'services' && <ServiceSectionEditor />}
          {activeSection === 'about' && <AboutEditor />}
          {activeSection === 'stories' && <SuccessStoriesEditor />}
          {activeSection === 'reviews' && <ReviewsEditor />}
          {activeSection === 'contact-booking' && <ContactBookingEditor />}
          {activeSection === 'enquiries' && <EnquiriesEditor />}
        </div>
      </section>
    </div>
  );
}
