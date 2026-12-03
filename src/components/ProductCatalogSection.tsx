import React, { useState } from 'react';
import { Check, MessageCircle, Send } from 'lucide-react';
import type { CompanyProfile, Product, ProductCategory } from '../types/vajra';
import {
  buildWhatsAppUrl,
  filterActiveProducts,
  getDraftCategoriesWithoutActiveProducts,
} from '../utils/vajraRules';
import { ResilientImage } from './ResilientImage';

interface ProductCatalogSectionProps {
  profile: CompanyProfile;
  categories: ProductCategory[];
  products: Product[];
  onEnquireProduct: (productName: string) => void;
}

export const ProductCatalogSection: React.FC<ProductCatalogSectionProps> = ({
  profile,
  categories,
  products,
  onEnquireProduct,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedUsageId, setExpandedUsageId] = useState<string | null>(null);

  const visibleProducts = filterActiveProducts(products, selectedCategory);
  const draftCategories = getDraftCategoriesWithoutActiveProducts(categories, products);

  return (
    <section id="products" className="border-b border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold text-[#1338BE]">
              03 · Product Portfolio
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Our Products
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Confirmed construction chemical products available for customer orders and dealer supply. Unconfirmed categories remain in draft status until activated by the administrator.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter products by category"
            className="flex max-w-full flex-wrap items-center gap-1.5 overflow-x-auto rounded-lg bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'All'}
              onClick={() => setSelectedCategory('All')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'All'
                  ? 'bg-[#0E2A8C] text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              All Active
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat.name
                    ? 'bg-[#0E2A8C] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {visibleProducts.length === 0 ? (
          <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
            <h3 className="font-display text-lg font-bold text-slate-900">
              {selectedCategory} — Pending Catalog Activation
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
              This product line is currently held as a draft in the VAJRA catalog until specifications and pricing are finalized by the administrator. You can still submit an early trade or availability enquiry.
            </p>
            <button
              type="button"
              onClick={() => onEnquireProduct(selectedCategory)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0E2A8C] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1338BE] transition-colors"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Request Product Availability
            </button>
          </div>
        ) : (
          <div
            className={`mt-10 grid gap-8 ${
              visibleProducts.length === 1
                ? 'grid-cols-1'
                : visibleProducts.length === 2
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {visibleProducts.map((product) => {
              const waLink = buildWhatsAppUrl(
                profile.whatsappNumber,
                `Hello VAJRA, I would like details and pricing for ${product.name}.`
              );
              const isUsageOpen = expandedUsageId === product.id;
              const isSingleFeatured = visibleProducts.length === 1;

              return (
                <article
                  key={product.id}
                  className={`overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-md ${
                    isSingleFeatured
                      ? 'grid grid-cols-1 items-stretch lg:grid-cols-12'
                      : 'flex flex-col'
                  }`}
                >
                  <div
                    className={`overflow-hidden bg-slate-50 ${
                      isSingleFeatured
                        ? 'aspect-[4/3] border-b border-slate-200 lg:col-span-5 lg:aspect-auto lg:h-full lg:border-b-0 lg:border-r'
                        : 'aspect-[4/3] w-full border-b border-slate-200'
                    }`}
                  >
                    <ResilientImage
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div
                    className={`flex flex-1 flex-col justify-between p-6 ${
                      isSingleFeatured ? 'lg:col-span-7 lg:p-8' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                      <span>{product.categoryName}</span>
                      <span className="font-mono tabular-nums font-semibold text-[#0E2A8C]">
                        {product.price || 'Price on Request'}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {product.description}
                    </p>

                    {product.features.length > 0 && (
                      <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-700">
                        {product.features.map((feat, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E2A8C]"
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
                      <p>
                        <strong className="font-semibold text-slate-900">Available Sizes:</strong>{' '}
                        {product.availableSizes.length > 0
                          ? product.availableSizes.join(' · ')
                          : 'To be confirmed'}
                      </p>
                      <p>
                        <strong className="font-semibold text-slate-900">Packaging:</strong>{' '}
                        {product.packagingInfo || 'Standard industrial packaging'}
                      </p>
                    </div>

                    <div className="mt-4">
                      <button
                        type="button"
                        aria-expanded={isUsageOpen}
                        onClick={() =>
                          setExpandedUsageId(isUsageOpen ? null : product.id)
                        }
                        className="text-xs font-semibold text-[#0E2A8C] hover:underline"
                      >
                        {isUsageOpen ? 'Hide Usage Instructions' : 'View Usage Instructions'}
                      </button>
                      {isUsageOpen && (
                        <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                          {product.usageInstructions}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 flex items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => onEnquireProduct(product.name)}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0E2A8C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1338BE] transition-colors whitespace-nowrap"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        Enquire Now
                      </button>
                      {waLink ? (
                        <a
                          href={waLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FACC15] px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-yellow-300 transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          WhatsApp
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onEnquireProduct(product.name)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#FACC15] px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-yellow-300 transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          WhatsApp
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {draftCategories.length > 0 && selectedCategory === 'All' && (
          <div className="mt-12 rounded-xl border border-slate-200 bg-slate-50 p-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Additional VAJRA Product Categories (Draft — Pending Admin Activation)
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  These upcoming lines are managed in the Admin Dashboard and will appear as full catalog cards once confirmed and activated.
                </p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {draftCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-500">Draft Category</p>
                    <h4 className="mt-1 font-display text-base font-bold text-slate-900">
                      {cat.name}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {cat.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnquireProduct(cat.name)}
                    className="mt-4 self-start text-xs font-semibold text-[#0E2A8C] hover:underline"
                  >
                    Enquire for Availability
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
