'use client';

// Map, address, phone, email and social links on the contact page, laid out as in the client's PDF.
// Brand icons come from pulsoicon-react, which only runs on the client.
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandFacebook, BrandInstagram, BrandLinkedin, BrandTwitter, BrandYoutube } from 'pulsoicon-react';
import { contactInfo, contactMapEmbed } from '@/lib/contact';

const socialIcons: Record<string, typeof BrandFacebook> = {
  Facebook: BrandFacebook,
  Twitter: BrandTwitter,
  YouTube: BrandYoutube,
  Instagram: BrandInstagram,
  LinkedIn: BrandLinkedin,
};

// Address, phone and email always show, as in the client's layout; until a value is set in
// lib/contact.ts they read "Coming soon". WhatsApp and hours show only once set.
const detailItems = [
  { label: 'Address', value: contactInfo.address, href: contactInfo.mapLink, Icon: MapPin, external: true, always: true },
  { label: 'Phone Number', value: contactInfo.phoneDisplay, href: contactInfo.phoneTel ? `tel:${contactInfo.phoneTel}` : '', Icon: Phone, external: false, always: true },
  { label: 'WhatsApp', value: contactInfo.whatsapp ? `+${contactInfo.whatsapp}` : '', href: contactInfo.whatsapp ? `https://wa.me/${contactInfo.whatsapp}` : '', Icon: MessageCircle, external: true, always: false },
  { label: 'E-Mail', value: contactInfo.email, href: contactInfo.email ? `mailto:${contactInfo.email}` : '', Icon: Mail, external: false, always: true },
  { label: 'Hours', value: contactInfo.hours, href: '', Icon: Clock, external: false, always: false },
].filter((item) => item.always || item.value);

// The four networks in the client's layout always show; LinkedIn only once set.
const socialItems = [
  { label: 'Facebook', href: contactInfo.facebook },
  { label: 'Twitter', href: contactInfo.twitter },
  { label: 'YouTube', href: contactInfo.youtube },
  { label: 'Instagram', href: contactInfo.instagram },
  ...(contactInfo.linkedin ? [{ label: 'LinkedIn', href: contactInfo.linkedin }] : []),
];

// Until the office address is set, the map shows Dhaka so the layout is complete.
const mapSrc = contactMapEmbed || 'https://www.google.com/maps?q=Dhaka%2C%20Bangladesh&output=embed';

export default function ContactDetails() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
      <div className={`grid grid-cols-1 gap-6 rounded-3xl border border-slate-200 p-3 sm:p-5 lg:grid-cols-2 lg:gap-10`}>
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
          <iframe
            title="Career Bridge.Studio location map"
            src={mapSrc}
            className="h-[280px] w-full sm:h-[360px] lg:h-full lg:min-h-[380px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          {contactInfo.mapLink && (
          <a href={contactInfo.mapLink} target="_blank" rel="noopener noreferrer" className="block bg-white px-4 py-3 text-xs font-bold text-slate-600 hover:text-[#111827]">
            Open the map
          </a>
          )}
        </div>

        <div className="flex flex-col justify-center gap-5 px-2 py-2 sm:px-4 sm:py-4">
          <ul className="space-y-5">
            {detailItems.map(({ label, value, href, Icon, external }) => (
              <li key={label} className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FACC15] text-[#111827]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 pt-0.5">
                  <span className="block font-display text-base font-bold">{label}</span>
                  {!value ? (
                    <span className="block text-sm text-slate-400">Coming soon</span>
                  ) : href ? (
                    <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="block break-words text-sm text-slate-600 hover:text-[#111827] hover:underline">{value}</a>
                  ) : (
                    <span className="block break-words text-sm text-slate-600">{value}</span>
                  )}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-slate-200 pt-5">
            <h2 className="font-display text-base font-bold">Stay connected with us</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {socialItems.map((item) => {
                const Icon = socialIcons[item.label];
                const inner = (
                  <>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FACC15] text-[#111827]">
                      {Icon && <Icon className="h-4 w-4" />}
                    </span>
                    {item.label}
                  </>
                );
                if (!item.href) {
                  return (
                    <span key={item.label} title="Coming soon" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-200 py-1.5 pl-1.5 pr-3 text-xs font-bold text-slate-500">
                      {inner}
                    </span>
                  );
                }
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-slate-200 py-1.5 pl-1.5 pr-3 text-xs font-bold hover:border-[#111827]"
                  >
                    {inner}
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
