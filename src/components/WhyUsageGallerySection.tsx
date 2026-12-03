import React, { useState } from 'react';
import { BookOpen, ShieldCheck, X } from 'lucide-react';
import type { GalleryCategory, GalleryItem, WebsiteContent } from '../types/vajra';
import { ResilientImage } from './ResilientImage';

export const WhyChooseSection: React.FC<{ content: WebsiteContent }> = ({ content }) => {
  return (
    <section id="why-choose" className="border-b border-slate-200 bg-[#0E2A8C] py-16 text-white sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#FACC15]">
            04 · Standards &amp; Support
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Why Choose VAJRA
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-blue-100 sm:text-base">
            Focused on practical formulation consistency, clear technical guidance, and responsive support for contractors and trade partners.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {content.whyChoose.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col rounded-xl border border-white/15 bg-white/5 p-6"
            >
              <span className="font-mono text-xs font-semibold text-[#FACC15] tabular-nums">
                0{idx + 1}
              </span>
              <h3 className="mt-3 font-display text-lg font-bold text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-blue-100">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const ProductUsageSection: React.FC<{ content: WebsiteContent }> = ({ content }) => {
  const guides = content.usageGuides;
  const [activeIndex, setActiveIndex] = useState(0);
  const current = guides[activeIndex] || guides[0];

  if (!current) return null;

  return (
    <section id="usage" className="border-b border-slate-200 bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold text-[#1338BE]">
              05 · Application Guide
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Product Usage &amp; Safety Instructions
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Select a product category below for step-by-step site application and safety handling practices.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Product usage instructions"
            className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1"
          >
            {guides.map((guide, index) => (
              <button
                key={guide.id}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                onClick={() => setActiveIndex(index)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  index === activeIndex
                    ? 'bg-[#0E2A8C] text-white'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {guide.productName}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center gap-2.5 text-[#0E2A8C]">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
              <h3 className="font-display text-xl font-bold text-slate-900">
                {current.productName} — Step-by-Step Application
              </h3>
            </div>

            <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-500">Surface Preparation</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-800">
                {current.surfacePrep}
              </p>
            </div>

            <ol className="mt-6 space-y-4">
              {current.steps.map((step, i) => (
                <li key={i} className="flex items-start gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0E2A8C] font-mono text-xs font-bold text-white tabular-nums">
                    {i + 1}
                  </span>
                  <p className="pt-0.5 text-sm leading-relaxed text-slate-700">{step}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2.5 text-slate-900">
                <ShieldCheck className="h-5 w-5 text-[#0E2A8C]" aria-hidden="true" />
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Safety &amp; Storage Precautions
                </h3>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Follow standard personal protective practices on site when handling {current.productName}.
              </p>

              <ul className="mt-6 space-y-3">
                {current.safetyNotes.map((note, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-sm leading-relaxed text-slate-800"
                  >
                    {note}
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-6 border-t border-slate-200 pt-4 text-xs text-slate-500">
              Always consult the printed batch packaging label prior to mixing or surface application.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export const GallerySection: React.FC<{ gallery: GalleryItem[] }> = ({ gallery }) => {
  const [filter, setFilter] = useState<'All' | GalleryCategory>('All');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  const categories: Array<'All' | GalleryCategory> = [
    'All',
    'Product Packaging',
    'Brand Visuals',
    'Business Gallery',
  ];

  const items =
    filter === 'All' ? gallery : gallery.filter((g) => g.category === filter);

  return (
    <section id="gallery" className="border-b border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold text-[#1338BE]">
              06 · Packaging &amp; Brand Showcase
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Image Gallery
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Explore official VAJRA packaging visuals across sacks, canisters, pouches, and industrial pails.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter gallery images"
            className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={filter === cat}
                onClick={() => setFilter(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  filter === cat
                    ? 'bg-[#0E2A8C] text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedItem(item)}
              className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#0E2A8C]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-200 bg-slate-50">
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-4">
                <p className="text-xs font-medium text-slate-500">{item.category}</p>
                <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                {item.caption && (
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {item.caption}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>

        {selectedItem && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
            onClick={() => setSelectedItem(null)}
          >
            <div
              className="w-full max-w-3xl overflow-hidden rounded-xl border border-slate-700 bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {selectedItem.category}
                  </p>
                  <h3 id="lightbox-title" className="font-display text-lg font-bold text-slate-900">
                    {selectedItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Close image preview"
                  className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="max-h-[70vh] overflow-hidden bg-slate-100">
                <ResilientImage
                  src={selectedItem.imageUrl}
                  alt={selectedItem.title}
                  className="mx-auto max-h-[70vh] w-full object-contain"
                />
              </div>
              {selectedItem.caption && (
                <p className="border-t border-slate-200 px-5 py-3 text-sm text-slate-600">
                  {selectedItem.caption}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
