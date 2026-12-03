/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginPage } from './components/AdminLoginPage';
import {
  ContactUsSection,
  CustomerEnquirySection,
  DealerEnquirySection,
  SiteFooter,
} from './components/EnquiriesContactFooter';
import { FigmaDesignFrames } from './components/FigmaDesignFrames';
import {
  AboutSection,
  CompanyProfileSection,
  HeroBannerSection,
} from './components/HeroAboutProfile';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ProductCatalogSection } from './components/ProductCatalogSection';
import { SiteHeader } from './components/SiteHeader';
import {
  GallerySection,
  ProductUsageSection,
  WhyChooseSection,
} from './components/WhyUsageGallerySection';
import type { PublicBootstrapData } from './types/vajra';

type AppRoute = '/' | '/admin' | '/admin/login' | '/design-frames';

function resolveRouteFromLocation(): AppRoute {
  const path = window.location.pathname;
  if (path.startsWith('/admin/login')) return '/admin/login';
  if (path.startsWith('/admin')) return '/admin';
  if (path.startsWith('/design-frames')) return '/design-frames';
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(resolveRouteFromLocation);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [data, setData] = useState<PublicBootstrapData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [preselectedProduct, setPreselectedProduct] = useState<string>('');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const fetchBootstrap = useCallback(async () => {
    try {
      setLoadError(null);
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) {
        throw new Error('Failed to load VAJRA catalog data.');
      }
      const json = (await res.json()) as PublicBootstrapData;
      setData(json);
    } catch {
      setLoadError('Unable to reach VAJRA server. Please refresh the page.');
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  useEffect(() => {
    const onPopState = () => setRoute(resolveRouteFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (route === '/admin' && !adminToken) {
      window.history.replaceState({}, '', '/admin/login');
      setRoute('/admin/login');
    } else if (route === '/admin/login' && adminToken) {
      window.history.replaceState({}, '', '/admin');
      setRoute('/admin');
    }
  }, [route, adminToken]);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const navigateRoute = (nextRoute: AppRoute) => {
    const effectiveRoute =
      nextRoute === '/admin' && !adminToken ? '/admin/login' : nextRoute;
    if (window.location.pathname !== effectiveRoute) {
      window.history.pushState({}, '', effectiveRoute);
    }
    setRoute(effectiveRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthenticated = (token: string) => {
    setAuthNotice(null);
    setAdminToken(token);
    if (window.location.pathname !== '/admin') {
      window.history.pushState({}, '', '/admin');
    }
    setRoute('/admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async (reason?: string) => {
    const current = adminToken;
    setAdminToken(null);
    setAuthNotice(reason || null);
    if (current) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${current}` },
      }).catch(() => {});
    }
    if (window.location.pathname !== '/admin/login') {
      window.history.pushState({}, '', '/admin/login');
    }
    setRoute('/admin/login');
  };

  const scrollToSection = (sectionId: string) => {
    if (route !== '/') {
      navigateRoute('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEnquireProduct = (productName: string) => {
    setPreselectedProduct(productName);
    scrollToSection('customer-enquiry');
  };

  const quotaBanner = mapsQuotaExceeded ? (
    <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
      <span>
        Google Maps Platform quota reached. If you are the app owner, visit{' '}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-amber-950 underline hover:text-amber-800"
        >
          maps developer site
        </a>{' '}
        for instructions to update your account.
      </span>
    </div>
  ) : null;

  if (route === '/admin/login' || (route === '/admin' && !adminToken)) {
    return (
      <>
        {quotaBanner}
        <AdminLoginPage
          onAuthenticated={handleAuthenticated}
          onBackToSite={() => navigateRoute('/')}
          initialMessage={authNotice}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (route === '/admin' && adminToken) {
    return (
      <>
        {quotaBanner}
        <AdminDashboard
          token={adminToken}
          onSignOut={handleSignOut}
          onBackToSite={() => navigateRoute('/')}
          onDataUpdated={fetchBootstrap}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (route === '/design-frames') {
    return (
      <>
        {quotaBanner}
        <FigmaDesignFrames
          onBackToSite={() => navigateRoute('/')}
          onOpenAdmin={() => navigateRoute(adminToken ? '/admin' : '/admin/login')}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">VAJRA</h1>
        <p className="mt-2 text-sm text-slate-600">{loadError}</p>
        <button
          type="button"
          onClick={fetchBootstrap}
          className="mt-5 rounded-lg bg-[#0E2A8C] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1338BE]"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#0E2A8C] border-t-transparent" />
          <p className="mt-3 text-xs font-semibold text-slate-600">Loading VAJRA...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {quotaBanner}

      {/* SECTION 1 – HEADER */}
      <SiteHeader profile={data.profile} onNavigateSection={scrollToSection} />

      <main>
        {/* SECTION 2 – HERO BANNER */}
        <HeroBannerSection
          profile={data.profile}
          content={data.content}
          categoriesCount={data.categories.length}
          onExploreProducts={() => scrollToSection('products')}
          onContactUs={() => scrollToSection('contact')}
        />

        {/* SECTION 3 – ABOUT VAJRA */}
        <AboutSection profile={data.profile} content={data.content} />

        {/* SECTION 4 – COMPANY PROFILE */}
        <CompanyProfileSection
          profile={data.profile}
          onLocateClick={() => scrollToSection('contact')}
        />

        {/* SECTION 5 – OUR PRODUCTS */}
        <ProductCatalogSection
          profile={data.profile}
          categories={data.categories}
          products={data.products}
          onEnquireProduct={handleEnquireProduct}
        />

        {/* SECTION 6 – WHY CHOOSE VAJRA */}
        <WhyChooseSection content={data.content} />

        {/* SECTION 7 – PRODUCT USAGE */}
        <ProductUsageSection content={data.content} />

        {/* SECTION 8 – IMAGE GALLERY */}
        <GallerySection gallery={data.gallery} />

        {/* SECTION 9 – DEALER & DISTRIBUTOR */}
        <DealerEnquirySection />

        {/* SECTION 10 – CUSTOMER ENQUIRY */}
        <CustomerEnquirySection
          categories={data.categories}
          products={data.products}
          preselectedProduct={preselectedProduct}
        />

        {/* SECTION 11 – CONTACT US */}
        <ContactUsSection profile={data.profile} />
      </main>

      {/* SECTION 12 – FOOTER */}
      <SiteFooter
        profile={data.profile}
        categories={data.categories}
        onNavigateSection={scrollToSection}
        onOpenRoute={(r) => navigateRoute(r)}
      />

      <OfflineIndicator />
    </div>
  );
}
