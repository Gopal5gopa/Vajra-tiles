import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { CompanyProfile, Product, ProductCategory } from '../types/vajra';
import { buildWhatsAppUrl, formatPhoneDisplay } from '../utils/vajraRules';
import { GoogleMapSection } from './GoogleMapSection';
import { PWAInstallButton } from './PWAInstallButton';
import { VajraLogo } from './VajraLogo';

interface DealerAndCustomerFormsProps {
  categories: ProductCategory[];
  products?: Product[];
  preselectedProduct: string;
}

export const DealerEnquirySection: React.FC = () => {
  const [form, setForm] = useState({
    dealerName: '',
    businessName: '',
    mobileNumber: '',
    address: '',
    pinCode: '',
    district: '',
    state: '',
    message: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessId(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries/dealer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to submit dealer registration.');
        return;
      }
      setSuccessId(data.id);
      setForm({
        dealerName: '',
        businessName: '',
        mobileNumber: '',
        address: '',
        pinCode: '',
        district: '',
        state: '',
        message: '',
        website: '',
      });
    } catch {
      setError('Network error while submitting application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="dealer" className="border-b border-slate-200 bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-[#1338BE]">
              07 · Trade Partnership
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Dealer &amp; Distributor Registration
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Partner with VAJRA to distribute tile adhesives, grouts, washes, and waterproofing chemicals across your district. Submit your store or distributorship details below.
            </p>

            <div className="mt-8 space-y-4 rounded-xl border border-slate-200 bg-white p-6">
              <h3 className="font-display text-base font-bold text-slate-900">
                What Happens Next
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600">
                <li>1. Your dealer enquiry is securely recorded in our administrative portal.</li>
                <li>2. Our regional representative reviews territory availability and district coverage.</li>
                <li>3. You receive direct follow-up with wholesale pricing and supply schedules.</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="dealer-name" className="block text-xs font-semibold text-slate-700">
                    Dealer Name *
                  </label>
                  <input
                    id="dealer-name"
                    type="text"
                    required
                    value={form.dealerName}
                    onChange={(e) => setForm({ ...form, dealerName: e.target.value })}
                    placeholder="Full name"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                  />
                </div>
                <div>
                  <label htmlFor="dealer-business" className="block text-xs font-semibold text-slate-700">
                    Business Name *
                  </label>
                  <input
                    id="dealer-business"
                    type="text"
                    required
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder="Hardware / Tile showroom / Agency name"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                  />
                </div>
                <div>
                  <label htmlFor="dealer-mobile" className="block text-xs font-semibold text-slate-700">
                    Mobile Number *
                  </label>
                  <input
                    id="dealer-mobile"
                    type="tel"
                    required
                    value={form.mobileNumber}
                    onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                  />
                </div>
                <div>
                  <label htmlFor="dealer-pin" className="block text-xs font-semibold text-slate-700">
                    PIN Code *
                  </label>
                  <input
                    id="dealer-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={form.pinCode}
                    onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                    placeholder="6-digit PIN code"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="dealer-address" className="block text-xs font-semibold text-slate-700">
                    Address *
                  </label>
                  <input
                    id="dealer-address"
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Shop / Godown street address"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                  />
                </div>
                <div>
                  <label htmlFor="dealer-district" className="block text-xs font-semibold text-slate-700">
                    District *
                  </label>
                  <input
                    id="dealer-district"
                    type="text"
                    required
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    placeholder="District"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                  />
                </div>
                <div>
                  <label htmlFor="dealer-state" className="block text-xs font-semibold text-slate-700">
                    State *
                  </label>
                  <input
                    id="dealer-state"
                    type="text"
                    required
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    placeholder="State"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="dealer-message" className="block text-xs font-semibold text-slate-700">
                    Message
                  </label>
                  <textarea
                    id="dealer-message"
                    rows={3}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Share your current business lines, storage capacity, or territory interest"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                  />
                </div>
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="dealer-website">Website</label>
                  <input
                    id="dealer-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                  {error}
                </p>
              )}

              {successId && (
                <div role="status" className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Dealer application saved successfully (Reference: <span className="font-mono">{successId}</span>).
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full rounded-lg bg-[#0E2A8C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1338BE] disabled:opacity-60 transition-colors sm:w-auto"
              >
                {submitting ? 'Submitting Registration...' : 'Submit Dealer Application'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export const CustomerEnquirySection: React.FC<DealerAndCustomerFormsProps> = ({
  categories,
  products = [],
  preselectedProduct,
}) => {
  const selectableProducts = Array.from(
    new Set([
      ...products.map((p) => p.name),
      ...categories.map((c) => c.name),
    ])
  ).filter(Boolean);
  const defaultProduct = preselectedProduct || selectableProducts[0] || 'VAJRA C1 Tile Adhesive';
  const [form, setForm] = useState({
    customerName: '',
    customerEmail: '',
    phoneNumber: '',
    whatsappNumber: '',
    productSelection: defaultProduct,
    requiredQuantity: '',
    address: '',
    pinCode: '',
    district: '',
    state: '',
    additionalMessage: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [emailFeedback, setEmailFeedback] = useState<{
    businessEmailSent: boolean;
    customerEmailSent: boolean;
    emailError: string | null;
  } | null>(null);

  useEffect(() => {
    if (preselectedProduct) {
      setForm((prev) => ({ ...prev, productSelection: preselectedProduct }));
    }
  }, [preselectedProduct]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessId(null);
    setEmailFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries/customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to submit customer enquiry.');
        return;
      }
      setSuccessId(data.id);
      setEmailFeedback({
        businessEmailSent: Boolean(data.businessEmailSent),
        customerEmailSent: Boolean(data.customerEmailSent),
        emailError: data.emailError || null,
      });
      setForm({
        customerName: '',
        customerEmail: '',
        phoneNumber: '',
        whatsappNumber: '',
        productSelection: defaultProduct,
        requiredQuantity: '',
        address: '',
        pinCode: '',
        district: '',
        state: '',
        additionalMessage: '',
        website: '',
      });
    } catch {
      setError('Network error while saving enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="customer-enquiry" className="border-b border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#1338BE]">
            08 · Direct Order &amp; Quotation Request
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Customer Enquiry
          </h2>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Request product pricing, pack availability, and delivery support for your residential or commercial site. All enquiries are stored privately.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-xl border border-slate-200 bg-slate-50/60 p-6 sm:p-8"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="cust-name" className="block text-xs font-semibold text-slate-700">
                Customer Name *
              </label>
              <input
                id="cust-name"
                type="text"
                required
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                placeholder="Your full name"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
              />
            </div>

            <div>
              <label htmlFor="cust-email" className="block text-xs font-semibold text-slate-700">
                Email Address *
              </label>
              <input
                id="cust-email"
                type="email"
                required
                value={form.customerEmail}
                onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
              />
            </div>

            <div>
              <label htmlFor="cust-phone" className="block text-xs font-semibold text-slate-700">
                Phone Number *
              </label>
              <input
                id="cust-phone"
                type="tel"
                required
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                placeholder="10-digit phone number"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
              />
            </div>

            <div>
              <label htmlFor="cust-whatsapp" className="block text-xs font-semibold text-slate-700">
                WhatsApp Number
              </label>
              <input
                id="cust-whatsapp"
                type="tel"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="Same as phone if blank"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
              />
            </div>

            <div>
              <label htmlFor="cust-product" className="block text-xs font-semibold text-slate-700">
                Product Selection *
              </label>
              <select
                id="cust-product"
                required
                value={form.productSelection}
                onChange={(e) => setForm({ ...form, productSelection: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
              >
                {selectableProducts.map((itemName) => (
                  <option key={itemName} value={itemName}>
                    {itemName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cust-qty" className="block text-xs font-semibold text-slate-700">
                Required Quantity *
              </label>
              <input
                id="cust-qty"
                type="text"
                required
                value={form.requiredQuantity}
                onChange={(e) => setForm({ ...form, requiredQuantity: e.target.value })}
                placeholder="e.g. 40 Bags / 10 Buckets"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="cust-address" className="block text-xs font-semibold text-slate-700">
                Address *
              </label>
              <input
                id="cust-address"
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Site or delivery address"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
              />
            </div>

            <div>
              <label htmlFor="cust-pin" className="block text-xs font-semibold text-slate-700">
                PIN Code *
              </label>
              <input
                id="cust-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={form.pinCode}
                onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                placeholder="6-digit PIN code"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
              />
            </div>

            <div>
              <label htmlFor="cust-district" className="block text-xs font-semibold text-slate-700">
                District *
              </label>
              <input
                id="cust-district"
                type="text"
                required
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                placeholder="District"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
              />
            </div>

            <div>
              <label htmlFor="cust-state" className="block text-xs font-semibold text-slate-700">
                State *
              </label>
              <input
                id="cust-state"
                type="text"
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="State"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="cust-msg" className="block text-xs font-semibold text-slate-700">
                Additional Message
              </label>
              <textarea
                id="cust-msg"
                rows={3}
                value={form.additionalMessage}
                onChange={(e) => setForm({ ...form, additionalMessage: e.target.value })}
                placeholder="Tile type, preferred pack size, or delivery timeline"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
              />
            </div>
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="cust-website">Website</label>
              <input
                id="cust-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          {successId && (
            <div role="status" className="mt-4 space-y-1 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Customer enquiry saved successfully (Reference: <span className="font-mono">{successId}</span>).
                </span>
              </div>
              {emailFeedback && (
                <p className="pl-6 font-normal text-emerald-700">
                  {emailFeedback.customerEmailSent
                    ? 'A confirmation email has been sent to your email address.'
                    : emailFeedback.emailError
                      ? 'Enquiry stored securely; automatic email delivery is awaiting server SMTP credentials.'
                      : 'Enquiry recorded in our administrative portal.'}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#FACC15] px-7 py-3 text-sm font-bold text-slate-950 hover:bg-yellow-300 disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Submitting Enquiry...' : 'Submit Customer Enquiry'}
          </button>
        </form>
      </div>
    </section>
  );
};

export const ContactUsSection: React.FC<{ profile: CompanyProfile }> = ({ profile }) => {
  const [form, setForm] = useState({
    name: '',
    contactInfo: '',
    subject: '',
    message: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const waUrl = buildWhatsAppUrl(
    profile.whatsappNumber,
    `Hello ${profile.brandName || 'VAJRA'}, I would like to connect with your team.`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessId(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to send message.');
        return;
      }
      setSuccessId(data.id);
      setForm({ name: '', contactInfo: '', subject: '', message: '', website: '' });
    } catch {
      setError('Network error while sending message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="border-b border-slate-200 bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold text-[#1338BE]">
            09 · Reach Out
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Contact Us
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0E2A8C]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Company Address</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {profile.fullAddress}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {profile.villageTown}, {profile.district}, {profile.state} — {profile.pinCode}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#0E2A8C]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Phone Number</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                    {formatPhoneDisplay(profile.contactNumber)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#0E2A8C]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-slate-500">WhatsApp</p>
                  {waUrl ? (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block font-mono text-sm font-semibold text-[#0E2A8C] hover:underline"
                    >
                      {profile.whatsappNumber}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      To be updated by Administrator
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#0E2A8C]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Email</p>
                  <p className="mt-1 break-words text-[13px] font-semibold text-slate-900">
                    {profile.emailAddress}
                  </p>
                </div>
              </div>
            </div>

            <GoogleMapSection profile={profile} heightClass="h-[340px]" />
          </div>

          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="h-full rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
            >
              <h3 className="font-display text-xl font-bold text-slate-900">
                Send a Direct Message
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Have a question regarding product specifications, bulk dispatch, or regional dealership? Write to us.
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700">
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Full name"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                  />
                </div>

                <div>
                  <label htmlFor="contact-info" className="block text-xs font-semibold text-slate-700">
                    Phone Number or Email *
                  </label>
                  <input
                    id="contact-info"
                    type="text"
                    required
                    value={form.contactInfo}
                    onChange={(e) => setForm({ ...form, contactInfo: e.target.value })}
                    placeholder="Phone or email address"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                  />
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-semibold text-slate-700">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Topic of your message"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700">
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Write your message here..."
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0E2A8C] focus:outline-none focus:ring-2 focus:ring-[#0E2A8C]/20"
                  />
                </div>
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                  {error}
                </p>
              )}

              {successId && (
                <div role="status" className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Message received (Reference: <span className="font-mono">{successId}</span>).
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full rounded-lg bg-[#0E2A8C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1338BE] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Sending Message...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export const SiteFooter: React.FC<{
  profile: CompanyProfile;
  categories: ProductCategory[];
  onNavigateSection: (id: string) => void;
  onOpenRoute: (route: '/' | '/admin' | '/admin/login' | '/design-frames') => void;
}> = ({ profile, categories, onNavigateSection, onOpenRoute }) => {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <VajraLogo inverted />
            <p className="mt-4 text-sm font-semibold text-white">
              {profile.companyName}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {profile.fullAddress}, {profile.villageTown}, {profile.district}, {profile.state} — {profile.pinCode}, {profile.country}
            </p>
            <div className="mt-5">
              <PWAInstallButton variant="light" />
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white">Quick Links</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {[
                { id: 'home', label: 'Home' },
                { id: 'about', label: 'About Us' },
                { id: 'company-profile', label: 'Company Profile' },
                { id: 'why-choose', label: 'Why Choose VAJRA' },
                { id: 'usage', label: 'Product Usage' },
                { id: 'gallery', label: 'Gallery' },
                { id: 'dealer', label: 'Dealer Enquiry' },
                { id: 'customer-enquiry', label: 'Customer Enquiry' },
              ].map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection(item.id);
                    }}
                    className="text-slate-400 hover:text-[#FACC15] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white">Products</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <a
                    href="#products"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateSection('products');
                    }}
                    className="text-slate-400 hover:text-[#FACC15] transition-colors"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white">Contact Details</h3>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
              <li>
                <span className="block text-slate-500">Phone</span>
                <span className="font-mono text-slate-200">
                  {formatPhoneDisplay(profile.contactNumber)}
                </span>
              </li>
              <li>
                <span className="block text-slate-500">WhatsApp</span>
                <span className="font-mono text-slate-200">
                  {profile.whatsappNumber || 'Pending Admin Update'}
                </span>
              </li>
              <li>
                <span className="block text-slate-500">Email</span>
                <span className="text-slate-200">{profile.emailAddress}</span>
              </li>
            </ul>

            <div className="mt-6 flex flex-col gap-2 border-t border-slate-800 pt-4 text-xs">
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenRoute('/admin');
                }}
                className="font-semibold text-[#FACC15] hover:underline"
              >
                Admin Dashboard
              </a>
              <a
                href="/design-frames"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenRoute('/design-frames');
                }}
                className="font-semibold text-slate-300 hover:text-white hover:underline"
              >
                Figma Design &amp; Responsive Frames
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {profile.brandName || 'VAJRA'}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-white transition-colors"
            >
              Terms and Conditions
            </button>
          </div>
        </div>
      </div>

      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="legal-modal-title" className="font-display text-xl font-bold text-slate-900">
              {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
            </h3>
            {legalModal === 'privacy' ? (
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
                <p>
                  VAJRA collects customer enquiry, dealer registration, and contact form details strictly for responding to product orders, quotations, and distributorship requests.
                </p>
                <p>
                  Submitted personal phone numbers, WhatsApp numbers, and delivery addresses are stored securely on the server and are never published on public pages.
                </p>
                <p>
                  Interactive location maps on this website integrate Google Maps features and are subject to Google&apos;s Privacy Policy.
                </p>
              </div>
            ) : (
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
                <p>
                  Product descriptions, pack sizes, and usage instructions are provided for general guidance. Always verify site substrate suitability and printed batch packaging instructions before application.
                </p>
                <p>
                  Pricing, availability, and regional dealership terms are confirmed directly by authorized VAJRA personnel upon enquiry review.
                </p>
                <p>
                  This website integrates Google Maps features; your use of the embedded map is subject to the Google Maps / Google Earth Additional Terms of Service.
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="mt-6 w-full rounded-lg bg-[#0E2A8C] py-2.5 text-sm font-semibold text-white hover:bg-[#1338BE]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
};
