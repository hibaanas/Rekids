import React, { useState, useEffect } from 'react';
import HomePage from './pages/public/HomePage';
import AuthPage from './pages/public/AuthPage';
import ProductsPage from './pages/app/ProductsPage';
import ProfilePage from './pages/app/ProfilePage';
import SellForCreditsPage from './pages/app/SellForCreditsPage';
import ShamCashCheckoutPage from './pages/app/ShamCashCheckoutPage';
import AdminDashboard from './components/admin/AdminDashboard';
import { useAuth } from './context/AuthContext';
import { useUserPoints } from './hooks/useProfileAndChildren';

const PENDING_ACTION_KEY = 'rekids_pending_action';
const CART_STORAGE_KEY = 'rekids_purchase_cart';
const SWAPS_STORAGE_KEY = 'rekids_user_swaps';

const isAdminLocation = () => {
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  return hash.includes('admin') || path.endsWith('/admin');
};

export default function App() {
  const { isAuthenticated } = useAuth();
  const livePoints = useUserPoints();

  const [currentView, setCurrentView] = useState(() => {
    if (isAdminLocation()) return 'admin';
    return isAuthenticated ? 'products' : 'home';
  }); // 'home' | 'auth' | 'products' | 'profile' | 'sell' | 'checkout' | 'admin'
  const [authMode, setAuthMode] = useState('login');
  const [pendingFeature, setPendingFeature] = useState(null);
  const [checkoutPayload, setCheckoutPayload] = useState(null);

  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [swapsList, setSwapsList] = useState(() => {
    try {
      const saved = localStorage.getItem(SWAPS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const handleRouteChange = () => {
      if (isAdminLocation()) {
        setCurrentView('admin');
      }
    };

    handleRouteChange();
    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);

    return () => {
      window.removeEventListener('hashchange', handleRouteChange);
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  const handleNavigateAuth = (mode = 'login') => {
    setAuthMode(mode);
    setCurrentView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProtectedAction = (featureTitle) => {
    if (!isAuthenticated) {
      localStorage.setItem(PENDING_ACTION_KEY, featureTitle);
      setAuthMode('login');
      setCurrentView('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setCurrentView('products');
    setPendingFeature(featureTitle);
  };

  useEffect(() => {
    if (isAuthenticated && currentView === 'auth') {
      const savedAction = localStorage.getItem(PENDING_ACTION_KEY);
      if (savedAction) {
        localStorage.removeItem(PENDING_ACTION_KEY);
        setPendingFeature(savedAction);
      }
      setCurrentView('products');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [isAuthenticated, currentView]);

  const totalCartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  if (currentView === 'admin') {
    return (
      <AdminDashboard
        onBackToStore={() => {
          window.location.hash = '';
          setCurrentView('products');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGoHome={() => {
          window.location.hash = '';
          setCurrentView('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  if (currentView === 'checkout') {
    return (
      <ShamCashCheckoutPage
        checkoutData={checkoutPayload}
        onBack={() => {
          setCurrentView('products');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSuccessComplete={() => {
          if (checkoutPayload?.type === 'cart') {
            setCartItems([]);
          }
          setCheckoutPayload(null);
          setCurrentView('products');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  if (currentView === 'auth') {
    return (
      <AuthPage
        initialMode={authMode}
        onBackToHome={() => {
          localStorage.removeItem(PENDING_ACTION_KEY);
          setCurrentView('home');
        }}
      />
    );
  }

  if (currentView === 'profile') {
    return (
      <ProfilePage
        cartCount={totalCartCount}
        swapsCount={swapsList.length}
        onBackToStore={() => {
          setCurrentView('products');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGoHome={() => {
          setCurrentView('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGoSell={() => {
          setCurrentView('sell');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  if (currentView === 'sell') {
    return (
      <SellForCreditsPage
        points={livePoints}
        cartCount={totalCartCount}
        swapsCount={swapsList.length}
        onOpenCart={() => setCurrentView('products')}
        onOpenSwaps={() => setCurrentView('products')}
        onOpenProfile={() => setCurrentView('profile')}
        onGoHome={() => setCurrentView('home')}
        onGoStore={() => setCurrentView('products')}
      />
    );
  }

  if (currentView === 'products') {
    return (
      <ProductsPage
        cartItems={cartItems}
        setCartItems={setCartItems}
        swapsList={swapsList}
        setSwapsList={setSwapsList}
        onGoHome={() => {
          setPendingFeature(null);
          setCurrentView('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenProfile={() => {
          setCurrentView('profile');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGoSell={() => {
          setCurrentView('sell');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onProceedToCheckout={(payload) => {
          setCheckoutPayload(payload);
          setCurrentView('checkout');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <HomePage
      onNavigateAuth={handleNavigateAuth}
      onProtectedAction={handleProtectedAction}
      activeFeatureModal={pendingFeature}
      onCloseFeatureModal={() => setPendingFeature(null)}
    />
  );
}