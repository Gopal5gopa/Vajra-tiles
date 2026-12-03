import React from 'react';
import { ArrowRight, Building2, Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import type { CompanyProfile, WebsiteContent } from '../types/vajra';
import { formatPhoneDisplay } from '../utils/vajraRules';
import { ResilientImage } from './ResilientImage';

interface HeroAboutProfileProps {
  profile: CompanyProfile;
  content: WebsiteContent;
  categoriesCount?: number;
  onExploreProducts: () => void;
  onContactUs: () => void;
}

export const HeroBannerSection: React.FC<HeroAboutProfileProps> = ({
  profile,
  content,
  categoriesCount = 5,
  onExploreProducts,
  onContactUs,
}) => {
  const brandDisplay = profile.brandName || 'VAJRA';
  const cleanTagline =
    brandDisplay.toUpperCase().includes('TILE ADHESIVE') &&
    /^tile adhesive\s*&/i.test(content.heroTagline)
      ? content.heroTagline.replace(/^tile adhesive\s*&\s*/i, '')
      : content.heroTagline;

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#0E2A8C] text-white"
    >
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 25%, #FACC15 0%, transparent 45%), linear-gradient(135deg, #1338BE 0%, #071952 100%)',
        }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-[#FACC15]">
              {brandDisplay}
              {cleanTagline ? ` · ${cleanTagline}` : ''}
            </p>
            <h1
              className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              {content.heroHeadline}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-blue-100 sm:text-lg">
              {content.heroSubheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreProducts}
                className="inline-flex items-center gap-2 rounded-lg bg-[#FACC15] px-6 py-3 text-sm font-bold text-slate-950 hover:bg-yellow-300 transition-colors whitespace-nowrap shrink-0"
              >
                {content.heroPrimaryCta || 'Explore Products'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onContactUs}
                className="inline-flex items-center gap-2 rounded-lg border border-blue-300/50 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
              >
                {content.heroSecondaryCta || 'Contact Us'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] overflow-hidden rounded-xl border border-white/15 bg-slate-900 shadow-2xl">
              <ResilientImage
                src="/src/assets/images/vajra_hero_packaging_1796290764962.jpg"
                alt="VAJRA Tile Adhesive 20kg packaging beside porcelain floor tiles and notched trowel"
                className="h-full w-full object-cover"
                eager
              />
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/15 pt-8 sm:grid-cols-4">
          <div>
            <p className="text-xs font-medium text-blue-200">Core Brand</p>
            <p className="mt-1 font-display text-lg font-bold text-white">
              {brandDisplay}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-blue-200">Product Range</p>
            <p className="mt-1 font-display text-lg font-bold text-white tabular-nums">
              {categoriesCount} Core Categories
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-blue-200">Trade Network</p>
            <p className="mt-1 font-display text-lg font-bold text-white">
              Dealers &amp; Contractors
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-blue-200">Supply Origin</p>
            <p className="mt-1 font-display text-lg font-bold text-white">
              {profile.country || 'India'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export const AboutSection: React.FC<{
  profile: CompanyProfile;
  content: WebsiteContent;
}> = ({ profile, content }) => {
  return (
    <section id="about" className="border-b border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="h-full min-h-[300px] overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <ResilientImage
                src="/src/assets/images/vajra_tile_adhesive_1796290764570.jpg"
                alt="VAJRA polymer-modified tile adhesive industrial bag packaging"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-semibold text-[#1338BE]">
              01 · About {profile.brandName || 'VAJRA'}
            </p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {content.aboutTitle}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-700">
              {content.aboutIntro}
            </p>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {content.aboutOverview}
            </p>

            <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-200 pt-6 sm:grid-cols-2">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Brand Focus
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Dedicated to tile fixing adhesives, surface washes, joint grouts, grout cleaners, and waterproofing compounds.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Business Information
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {content.aboutBusinessInfo}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const CompanyProfileSection: React.FC<{
  profile: CompanyProfile;
  onLocateClick: () => void;
}> = ({ profile, onLocateClick }) => {
  const rows = [
    { label: 'Company Name', value: profile.companyName },
    { label: 'Brand Name', value: profile.brandName },
    { label: 'Owner Name', value: profile.ownerName },
    { label: 'Full Address', value: profile.fullAddress },
    { label: 'Village / Town', value: profile.villageTown },
    { label: 'PIN Code', value: profile.pinCode, mono: true },
    { label: 'District', value: profile.district },
    { label: 'State', value: profile.state },
    { label: 'Country', value: profile.country },
    { label: 'Contact Number', value: formatPhoneDisplay(profile.contactNumber), mono: true },
    {
      label: 'WhatsApp Number',
      value: profile.whatsappNumber ? profile.whatsappNumber : 'To be updated by Administrator',
      mono: true,
    },
    { label: 'Email Address', value: profile.emailAddress },
  ];

  return (
    <section id="company-profile" className="border-b border-slate-200 bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-[#1338BE]">
              02 · Corporate Record
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
              Company Profile
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Official registered details, operational address, and communication channels maintained directly by the VAJRA administration team.
            </p>
          </div>
          <button
            type="button"
            onClick={onLocateClick}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            <MapPin className="h-4 w-4 text-[#0E2A8C]" aria-hidden="true" />
            View Google Maps Location
          </button>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
            {rows.map((item) => (
              <div
                key={item.label}
                className="border-b border-slate-200 p-5 sm:odd:border-r lg:border-r lg:[&:nth-child(3n)]:border-r-0"
              >
                <dt className="text-xs font-medium text-slate-500">{item.label}</dt>
                <dd
                  className={`mt-1.5 text-sm font-semibold text-slate-900 ${
                    item.mono ? 'font-mono tabular-nums' : ''
                  }`}
                >
                  {item.value || 'To be updated'}
                </dd>
              </div>
            ))}
          </div>

          <div className="flex flex-col justify-between gap-4 bg-[#0E2A8C]/5 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0E2A8C]" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-slate-500">Google Maps Location</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  {profile.mapsLabel || 'Location coordinates manageable via Admin Dashboard'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#0E2A8C]" aria-hidden="true" />
                {formatPhoneDisplay(profile.contactNumber)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="h-3.5 w-3.5 text-[#0E2A8C]" aria-hidden="true" />
                {profile.whatsappNumber || 'WhatsApp pending'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#0E2A8C]" aria-hidden="true" />
                {profile.emailAddress}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
