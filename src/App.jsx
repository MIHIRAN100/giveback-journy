import React, { useState, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import Footer from './components/Footer';
import CookieBar from './components/CookieBar';
import HeroPromoBadge from './components/HeroPromoBadge';
import Home from './pages/Home';

import BottomAdBanner from './components/BottomAdBanner';
import ChatBot from './components/ChatBot';
import Breadcrumbs from './components/Breadcrumbs';
import ScrollToTop from './components/ScrollToTop';
import TourDetailsPromoBanner from './components/TourDetailsPromoBanner';
import PageTransitionLoader from './components/PageTransitionLoader';
import ProfileLoader from './components/ProfileLoader';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

import { CompareProvider } from './context/CompareContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { ReactLenis } from 'lenis/react';
import { Analytics } from '@vercel/analytics/react';

// Lazy-loaded route pages for dramatically faster initial page load
const PackagesPage = lazy(() => import('./pages/PackagesPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsAndConditions = lazy(() => import('./pages/TermsAndConditions'));
const ExclusiveJourneys = lazy(() => import('./pages/ExclusiveJourneys'));
const VolunteerPage = lazy(() => import('./pages/VolunteerPage'));
const TourDetails = lazy(() => import('./pages/TourDetails'));
const BookingPage = lazy(() => import('./pages/BookingPage'));
const BookingInquiryPage = lazy(() => import('./pages/BookingInquiryPage'));
const VolunteerInquiryPage = lazy(() => import('./pages/VolunteerInquiryPage'));
const VolunteerProgramDetails = lazy(() => import('./pages/VolunteerProgramDetails'));
const Compare = lazy(() => import('./pages/Compare'));
const NDAPage = lazy(() => import('./pages/NDAPage'));
const CookiePolicy = lazy(() => import('./pages/CookiePolicy'));

// Auth pages
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Account = lazy(() => import('./pages/Account'));

// Admin pages
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const DashboardOverview = lazy(() => import('./pages/admin/DashboardOverview'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminBookings = lazy(() => import('./pages/admin/AdminBookings'));
const AdminPayments = lazy(() => import('./pages/admin/AdminPayments'));
const AdminArrivals = lazy(() => import('./pages/admin/AdminArrivals'));
const AdminPlaceholder = lazy(() => import('./pages/admin/AdminPlaceholder'));
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers'));

const AppContent = () => {
  const [cookieVisible, setCookieVisible] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const isTourDetails = location.pathname.startsWith('/package/');
  const isVolunteerDetails = location.pathname.startsWith('/volunteer-program/');
  const isPackagesPage = ['/packages', '/tours', '/tour'].includes(location.pathname);
  const isVolunteerPage = location.pathname === '/volunteer';
  const showPromoBanner = isTourDetails || isVolunteerDetails || isPackagesPage || isVolunteerPage;
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isProtectedOrAdmin = location.pathname.startsWith('/account') || location.pathname.startsWith('/admin');
  const isAboutPage = location.pathname === '/exclusive-journeys' || location.pathname === '/about-us';
  const isContactPage = location.pathname === '/contact';
  const showGlobalBadge = ['/packages', '/volunteer', '/exclusive-journeys', '/contact'].includes(location.pathname);

  return (
    <div className="App" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <PageTransitionLoader />
      <Navbar />
      <AuthModal />
      <main style={{ flex: 1, paddingTop: (isHomePage || isProtectedOrAdmin || isAboutPage || isContactPage) ? '0' : 'var(--navbar-height, 90px)' }}>
        {showPromoBanner && <TourDetailsPromoBanner />}
        {!isHomePage && <Breadcrumbs />}
        <Suspense fallback={<ProfileLoader minHeight="65vh" isLoaded={false} label="Loading page" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/packages" element={<PackagesPage />} />
            <Route path="/tours" element={<PackagesPage />} />
            <Route path="/tour" element={<PackagesPage />} />
            <Route path="/package/:id" element={<TourDetails />} />
            <Route path="/inquiry/:id" element={<BookingInquiryPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
            <Route path="/exclusive-journeys" element={<ExclusiveJourneys />} />
            <Route path="/about-us" element={<ExclusiveJourneys />} />
            <Route path="/volunteer" element={<VolunteerPage />} />
            <Route path="/volunteer-program/:id" element={<VolunteerProgramDetails />} />
            <Route path="/volunteer-inquiry" element={<VolunteerInquiryPage />} />

            <Route path="/compare" element={<Compare />} />
            <Route path="/booking" element={<BookingPage />} />
            <Route path="/nda" element={<NDAPage />} />
            <Route path="/cookie-policy" element={<CookiePolicy />} />

            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/account" element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<DashboardOverview />} />
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="volunteers" element={<AdminPlaceholder title="Volunteers" />} />
              <Route path="tours" element={<AdminProducts type="tour" />} />
              <Route path="volunteer-packages" element={<AdminProducts type="volunteer" />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="payments" element={<AdminPayments />} />
              <Route path="arrivals" element={<AdminArrivals />} />
              <Route path="accommodation" element={<AdminPlaceholder title="Accommodation" />} />
              <Route path="audit" element={<AdminPlaceholder title="Audit History" />} />
              <Route path="settings" element={<AdminPlaceholder title="System Settings" />} />
            </Route>
          </Routes>
        </Suspense>
      </main>
      {!isAdminRoute && <Footer />}
      <CookieBar onVisibilityChange={setCookieVisible} />
      {showGlobalBadge && <HeroPromoBadge />}
      <BottomAdBanner isCookieVisible={cookieVisible} />
      <ChatBot cookieVisible={cookieVisible} isHomePage={isHomePage} isTourDetails={isTourDetails} isVolunteerDetails={isVolunteerDetails} />
    </div>
  );
};

function App() {
  return (
    <ReactLenis root>
      <Router>
        <AuthProvider>
          <ScrollToTop />
          <CurrencyProvider>
            <CompareProvider>
              <AppContent />
              <Analytics />
            </CompareProvider>
          </CurrencyProvider>
        </AuthProvider>
      </Router>
    </ReactLenis>
  );
}

export default App;
