import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useFreshlyStore } from './hooks/useFreshlyStore';
import { AddressesPage } from './pages/AddressesPage';
import { CartPage } from './pages/CartPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { InboxSupportPage } from './pages/InboxSupportPage';
import { LandingPage } from './pages/LandingPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { OrdersAndTrackPage } from './pages/OrdersAndTrackPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProfileSettingsLegalPage } from './pages/ProfileSettingsLegalPage';
import { SearchPage } from './pages/SearchPage';
import { ShopHomePage } from './pages/ShopHomePage';
import { StoresAndBrandsPage } from './pages/StoresAndBrandsPage';
import { WalletRewardsPage } from './pages/WalletRewardsPage';
import { WishlistComparePage } from './pages/WishlistComparePage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  const { state } = useFreshlyStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/shop" element={<ShopHomePage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/stores" element={<StoresAndBrandsPage />} />
        <Route path="/stores/:id" element={<StoresAndBrandsPage />} />
        <Route path="/brands" element={<StoresAndBrandsPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/addresses" element={<AddressesPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/orders" element={<OrdersAndTrackPage />} />
        <Route path="/orders/:id/track" element={<OrdersAndTrackPage />} />
        <Route path="/track/:id" element={<OrdersAndTrackPage />} />
        <Route path="/wallet" element={<WalletRewardsPage />} />
        <Route path="/rewards" element={<WalletRewardsPage />} />
        <Route path="/referral" element={<WalletRewardsPage />} />
        <Route path="/wishlist" element={<WishlistComparePage />} />
        <Route path="/compare" element={<WishlistComparePage />} />
        <Route path="/inbox" element={<InboxSupportPage />} />
        <Route path="/support" element={<InboxSupportPage />} />
        <Route path="/notifications" element={<InboxSupportPage />} />
        <Route path="/blog" element={<InboxSupportPage />} />
        <Route path="/profile" element={<ProfileSettingsLegalPage />} />
        <Route path="/settings" element={<ProfileSettingsLegalPage />} />
        <Route path="/legal" element={<ProfileSettingsLegalPage />} />
        <Route path="/legal/:slug" element={<ProfileSettingsLegalPage />} />
        <Route path="/maintenance" element={<ProfileSettingsLegalPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
