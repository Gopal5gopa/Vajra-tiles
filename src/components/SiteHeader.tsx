import React, { useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import type { CompanyProfile } from '../types/vajra';
import { buildWhatsAppUrl } from '../utils/vajraRules';
import { VajraLogo } from './VajraLogo';

interface SiteHeaderProps {
  profile: CompanyProfile;
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'products', label: 'Products' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact' },
  { id: 'dealer', label: 'Dealer Enquiry' },
];

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  profile,
  onNavigateSection,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const waUrl = buildWhatsAppUrl(
    profile.whatsappNumber,
    `Hello ${profile.brandName || 'VAJRA'}, I would like to enquire about your construction chemical products.`
  );

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0E2A8C] rounded"
        >
          <VajraLogo />
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(link.id);
              }}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#0E2A8C] underline-offset-4 hover:underline transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {waUrl ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#FACC15] px-4 py-2 text-xs font-bold text-slate-950 hover:bg-yellow-300 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          ) : (
            <button
              type="button"
              onClick={() => handleLinkClick('customer-enquiry')}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#FACC15] px-4 py-2 text-xs font-bold text-slate-950 hover:bg-yellow-300 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp Enquiry
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.id);
                }}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 hover:text-[#0E2A8C]"
              >
                {link.label}
              </a>
            ))}
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#FACC15] px-4 text-sm font-bold text-slate-950"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat on WhatsApp
              </a>
            ) : (
              <button
                type="button"
                onClick={() => handleLinkClick('customer-enquiry')}
                className="mt-2 flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#FACC15] px-4 text-sm font-bold text-slate-950"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp Enquiry
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};
