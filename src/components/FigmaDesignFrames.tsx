import React, { useState } from 'react';
import { ArrowLeft, Monitor, Shield, Smartphone, Tablet } from 'lucide-react';
import { VajraLogo } from './VajraLogo';

interface FigmaDesignFramesProps {
  onBackToSite: () => void;
  onOpenAdmin: () => void;
}

type FrameKey = 'desktop' | 'android' | 'iphone' | 'tablet' | 'admin';

const FRAMES: Array<{
  key: FrameKey;
  label: string;
  width: number;
  height: number;
  device: string;
  route: string;
  notes: string;
}> = [
  {
    key: 'desktop',
    label: 'Desktop Frame (1440px)',
    width: 1440,
    height: 900,
    device: 'Desktop Web · 1440 × 900',
    route: '/',
    notes: 'Full 12-section corporate grid with 3-zone sticky top bar, 12-column hero split, and 3-column product cards.',
  },
  {
    key: 'android',
    label: 'Android Mobile Frame (390px)',
    width: 390,
    height: 844,
    device: 'Android Phone · 390 × 844',
    route: '/',
    notes: 'Single-column stacked layout, 44px touch targets, hamburger drawer, and installable PWA manifest.',
  },
  {
    key: 'iphone',
    label: 'iPhone Mobile Frame (393px)',
    width: 393,
    height: 852,
    device: 'iPhone 15 / Safari · 393 × 852',
    route: '/',
    notes: 'iOS Safari apple-touch-icon & Add to Home Screen guide, crisp vertical rhythm with zero horizontal overflow.',
  },
  {
    key: 'tablet',
    label: 'Tablet Responsive Frame (768px)',
    width: 768,
    height: 1024,
    device: 'Tablet · 768 × 1024',
    route: '/',
    notes: '2-column adaptive grid for Company Profile, Product Cards, Why Choose VAJRA, and Enquiry forms.',
  },
  {
    key: 'admin',
    label: 'Admin Dashboard Frame (1440px)',
    width: 1440,
    height: 900,
    device: 'Admin Console · 1440 × 900',
    route: '/admin',
    notes: 'Protected workspace with scrypt auth, 256px sidebar navigation, tabular metrics, and instant catalog publishing.',
  },
];

export const FigmaDesignFrames: React.FC<FigmaDesignFramesProps> = ({
  onBackToSite,
  onOpenAdmin,
}) => {
  const [selected, setSelected] = useState<FrameKey>('desktop');
  const current = FRAMES.find((f) => f.key === selected) || FRAMES[0];

  const scale = current.width >= 1440 ? 0.65 : current.width >= 768 ? 0.8 : 1;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <VajraLogo size="sm" />
            <span className="text-xs font-semibold text-slate-600">
              Figma Design System &amp; Multi-Device Frame Inspector
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Open Admin
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E2A8C] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1338BE]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Live Website
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Design Tokens Summary */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            VAJRA Brand &amp; UI Architecture Blueprint
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Color system, typography scale, and all 5 responsive design frames derived from the VAJRA packaging identity.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">Color Tokens (60-30-10)</p>
              <div className="mt-3 space-y-2 text-xs font-mono">
                <div className="flex items-center gap-2.5">
                  <span className="h-5 w-5 rounded border border-slate-300 bg-[#0E2A8C]" />
                  <span>#0E2A8C · Royal Blue Primary</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="h-5 w-5 rounded border border-slate-300 bg-[#FACC15]" />
                  <span>#FACC15 · Bright Yellow Accent</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="h-5 w-5 rounded border border-slate-300 bg-white" />
                  <span>#FFFFFF · Crisp Neutral Canvas</span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">Typography Pairings</p>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                <li><strong>Display:</strong> Outfit (600–800)</li>
                <li><strong>Body:</strong> Plus Jakarta Sans (400–600)</li>
                <li><strong>Tabular Data:</strong> JetBrains Mono</li>
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500">12-Section Homepage Hierarchy</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Header · Hero Banner · About VAJRA · Company Profile · Our Products · Why Choose VAJRA · Product Usage · Image Gallery · Dealer Form · Customer Enquiry · Contact &amp; Maps · Footer
              </p>
            </div>
          </div>
        </section>

        {/* Frame Selector */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {FRAMES.map((frame) => {
              const Icon =
                frame.key === 'desktop'
                  ? Monitor
                  : frame.key === 'admin'
                    ? Shield
                    : frame.key === 'tablet'
                      ? Tablet
                      : Smartphone;
              return (
                <button
                  key={frame.key}
                  type="button"
                  onClick={() => setSelected(frame.key)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                    selected === frame.key
                      ? 'bg-[#0E2A8C] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {frame.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {current.label}
                </h2>
                <p className="text-xs text-slate-600">{current.notes}</p>
              </div>
              <span className="font-mono text-xs font-semibold text-[#0E2A8C] tabular-nums">
                {current.device}
              </span>
            </div>

            <div className="mt-6 flex justify-center overflow-x-auto bg-slate-100 p-6 rounded-lg">
              {current.key === 'admin' ? (
                <div className="w-full max-w-5xl overflow-hidden rounded-xl border-2 border-slate-800 bg-slate-50 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3">
                    <div className="flex items-center gap-3">
                      <VajraLogo size="sm" />
                      <span className="text-xs font-semibold text-slate-500">
                        Admin Console Frame · Private Owner Access
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      className="rounded-lg bg-[#0E2A8C] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1338BE]"
                    >
                      Open Live Admin Login
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    <div className="border-b border-slate-200 bg-white p-4 md:col-span-3 md:border-b-0 md:border-r">
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        256px Navigation
                      </p>
                      <ul className="space-y-1.5 text-xs font-semibold text-slate-700">
                        {[
                          'Overview & Status',
                          'Company Profile & Maps',
                          'Products (C1 / C2 / Drafts)',
                          'Categories',
                          'Customer Enquiries',
                          'Email Settings (SMTP)',
                          'Dealer & Contact',
                          'Gallery Manager',
                          'Website Content',
                        ].map((label, idx) => (
                          <li
                            key={label}
                            className={`rounded-md px-3 py-1.5 ${
                              idx === 0 ? 'bg-[#0E2A8C] text-white' : 'bg-slate-50'
                            }`}
                          >
                            {label}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-4 p-5 md:col-span-9">
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {[
                          { k: 'Active Products', v: 'C1 & C2 Active' },
                          { k: 'Customer Enquiries', v: 'CSV + Email' },
                          { k: 'Dealer Applications', v: 'Search & Status' },
                          { k: 'Security', v: 'Scrypt + HMAC' },
                        ].map((card) => (
                          <div key={card.k} className="rounded-lg border border-slate-200 bg-white p-3.5">
                            <p className="text-[11px] text-slate-500">{card.k}</p>
                            <p className="mt-1 font-display text-sm font-bold text-[#0E2A8C]">{card.v}</p>
                          </div>
                        ))}
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-600">
                        <p className="font-semibold text-slate-900">Protected Architecture Notice</p>
                        <p className="mt-1">
                          All admin pages and endpoints require owner authentication at <code className="font-mono">/admin/login</code> and store zero sensitive customer records in public bundles.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    width: `${Math.round(current.width * scale)}px`,
                    height: `${Math.round(current.height * scale)}px`,
                  }}
                  className="overflow-hidden rounded-xl border-2 border-slate-800 bg-white shadow-xl"
                >
                  <iframe
                    title={current.label}
                    src={current.route}
                    style={{
                      width: `${current.width}px`,
                      height: `${current.height}px`,
                      transform: `scale(${scale})`,
                      transformOrigin: 'top left',
                    }}
                    className="border-0"
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
