import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './api/client';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import BrewBuilder from './components/BrewBuilder';
import FeaturedDrinks from './components/FeaturedDrinks';
import MenuSection from './components/MenuSection';
import TableBookingSection from './components/TableBookingSection';
import OffersSection from './components/OffersSection';
import Gallery from './components/Gallery';
import ReviewsSection from './components/ReviewsSection';
import FaqSection from './components/FaqSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ReserveModal from './components/ReserveModal';
import TrackerModal from './components/TrackerModal';
import ToastNotification from './components/ToastNotification';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import MyAccountPage from './pages/MyAccountPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function ProtectedCustomerRoute({ children }) {
  const { isAuthenticated, authLoading } = useAuth();
  if (authLoading) {
    return <div className="min-h-screen pt-32 text-center text-stone-400">Checking session...</div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function ProtectedAdminRoute({ children }) {
  const { isAuthenticated, isAdmin, authLoading } = useAuth();
  if (authLoading) {
    return <div className="min-h-screen pt-32 text-center text-stone-400">Checking admin session...</div>;
  }
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
}

function AppShell() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin') && location.pathname !== '/admin/login';

  const [menuItems, setMenuItems] = useState([]);
  const [promos, setPromos] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loadingMenu, setLoadingMenu] = useState(true);

  const [reserveOpen, setReserveOpen] = useState(false);
  const [reserveInitial, setReserveInitial] = useState(null);
  const [tableRefreshKey, setTableRefreshKey] = useState(0);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [trackerInitialCode, setTrackerInitialCode] = useState('');

  const loadPublicData = useCallback(() => {
    Promise.all([api.getMenu(), api.getPromos(), api.getReviews()])
      .then(([menuRes, promoRes, reviewRes]) => {
        setMenuItems(menuRes.items || []);
        setPromos(promoRes.promos || []);
        setReviews(reviewRes.reviews || []);
      })
      .catch((err) => {
        console.error('Initial data load error:', err);
      })
      .finally(() => {
        setLoadingMenu(false);
      });
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  const openReserve = (selection = null) => {
    setReserveInitial(selection);
    setReserveOpen(true);
  };

  const openTracker = (code = '') => {
    setTrackerInitialCode(typeof code === 'string' ? code : '');
    setTrackerOpen(true);
  };

  const handleReviewAdded = (review) => {
    setReviews((prev) => [review, ...prev]);
  };

  const refreshTables = () => {
    setTableRefreshKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-coffee-950 text-stone-100">
      {!isAdminRoute && (
        <Header
          onOpenReserve={() => openReserve(null)}
          onOpenTracker={() => openTracker('')}
        />
      )}

      <Routes>
        <Route
          path="/"
          element={
            <main>
              <Hero onOpenReserve={() => openReserve(null)} />
              <About />
              <BrewBuilder />
              <FeaturedDrinks items={menuItems} />
              <MenuSection items={menuItems} loading={loadingMenu} />
              <TableBookingSection
                onSelectTable={(sel) => openReserve(sel)}
                refreshKey={tableRefreshKey}
              />
              <OffersSection promos={promos} />
              <Gallery />
              <ReviewsSection reviews={reviews} onReviewAdded={handleReviewAdded} />
              <FaqSection />
              <ContactSection />
            </main>
          }
        />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<LoginPage adminMode />} />
        <Route
          path="/my-account"
          element={
            <ProtectedCustomerRoute>
              <MyAccountPage onOpenReserve={() => openReserve(null)} />
            </ProtectedCustomerRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardPage onMenuChanged={loadPublicData} />
            </ProtectedAdminRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!isAdminRoute && (
        <Footer
          onOpenReserve={() => openReserve(null)}
          onOpenTracker={() => openTracker('')}
        />
      )}

      <CartDrawer onOpenTracker={openTracker} />
      <ReserveModal
        open={reserveOpen}
        initialSelection={reserveInitial}
        onClose={() => setReserveOpen(false)}
        onOpenTracker={openTracker}
        onReservationChanged={refreshTables}
      />
      <TrackerModal
        open={trackerOpen}
        initialCode={trackerInitialCode}
        onClose={() => setTrackerOpen(false)}
      />
      <ToastNotification />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <AppShell />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
