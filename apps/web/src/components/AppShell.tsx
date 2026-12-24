import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { Locale } from '@freshlyhub/shared';
import { useFreshlyStore } from '../hooks/useFreshlyStore';
import { BrandLogo } from './BrandLogo';
import { CartCapsule } from './CartCapsule';
import { CartRail } from './CartRail';
import { HubLocationModal } from './HubLocationModal';
import { Icon } from './Icon';
import { ActiveUiStatePreview, OfflineBanner, SlowNetworkBar } from './StateViews';
import { UiStateSwitcher } from './UiStateSwitcher';

interface AppShellProps {
  children: React.ReactNode;
  showCartRail?: boolean;
  hideSubnav?: boolean;
}

const PLACEHOLDERS = [
  'Search Rohu steaks, Poi Xaak, Malai Paneer...',
  'Try Joha Rice, Kaji Nemu, Assam Tea...',
  'Find cold-pressed mustard oil or brown eggs...',
];

export const AppShell: React.FC<AppShellProps> = ({
  children,
  showCartRail = false,
  hideSubnav = false,
}) => {
  const { state, bill, t, activeHub, unreadNotifs, formatPrice, store } = useFreshlyStore();
  const [searchInput, setSearchInput] = useState('');
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [hubModalOpen, setHubModalOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % PLACEHOLDERS.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!state.lastToast) return;
    const timer = window.setTimeout(() => store.dismissToast(), 3200);
    return () => window.clearTimeout(timer);
  }, [state.lastToast, store]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (q) store.addSearchHistory(q);
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const navLinks = [
    { to: '/shop', label: t.nav.home, icon: 'home' },
    { to: '/categories', label: t.nav.categories, icon: 'categories' },
    { to: '/stores', label: t.nav.hubs, icon: 'store-hub' },
    { to: '/brands', label: 'Brands', icon: 'sparkle-free-badge' },
    { to: '/orders', label: t.nav.orders, icon: 'box' },
    { to: '/wallet', label: t.nav.wallet, icon: 'wallet' },
    { to: '/wishlist', label: t.nav.wishlist, icon: 'heart' },
    { to: '/compare', label: t.nav.compare, icon: 'compare' },
    { to: '/support', label: t.nav.support, icon: 'headset' },
    { to: '/blog', label: 'Fresh Blog', icon: 'doc-legal' },
    { to: '/onboarding', label: 'Sign In', icon: 'lock' },
  ];

  const isRouteActive = (to: string) =>
    location.pathname === to || (to !== '/' && location.pathname.startsWith(to + '/'));

  return (
    <div className="fh-shell">
      <header className="fh-header">
        <div className="fh-header-inner">
          <Link to="/" className="fh-header-brand" aria-label="FreshlyHub Home">
            <BrandLogo theme={state.theme} size={34} />
          </Link>

          <button
            type="button"
            className="fh-hub-trigger"
            onClick={() => setHubModalOpen(true)}
            aria-label="Change delivery hub"
          >
            <Icon name="location-pin" size={17} color="var(--fh-vermilion)" />
            <span className="fh-hub-trigger-meta">
              <span className="fh-hub-eta-line">
                {activeHub.etaMins} {t.brand.deliveryIn} : {state.activePincode}
              </span>
              <span className="fh-hub-name-line">{activeHub.name}</span>
            </span>
            <Icon name="chevron-down" size={14} color="var(--fh-ink-muted)" />
          </button>

          <form className="fh-header-search" onSubmit={handleSearchSubmit}>
            <span className="fh-header-search-icon">
              <Icon name="search" size={16} />
            </span>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={PLACEHOLDERS[placeholderIdx]}
              aria-label="Search FreshlyHub catalog"
            />
            {searchInput && (
              <button
                type="button"
                className="fh-header-search-clear"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
              >
                <Icon name="close" size={14} />
              </button>
            )}
          </form>

          <div className="fh-header-actions">
            <Link to="/wallet" className="fh-header-pill" title="Wallet balance">
              <Icon name="wallet" size={15} color="var(--fh-forest)" />
              <span className="fh-mono">{formatPrice(state.walletBalance)}</span>
            </Link>

            <Link to="/notifications" className="fh-header-icon-btn" aria-label="Notifications">
              <Icon name="bell" size={17} />
              {unreadNotifs > 0 && <span className="fh-badge-dot">{unreadNotifs}</span>}
            </Link>

            <button
              type="button"
              className="fh-header-icon-btn"
              onClick={() => store.toggleTheme()}
              aria-label="Toggle dark or light theme"
            >
              <Icon name={state.theme === 'light' ? 'moon' : 'sun'} size={17} />
            </button>

            <select
              className="fh-lang-select"
              value={state.locale}
              onChange={(e) => store.setLocale(e.target.value as Locale)}
              aria-label="Select language"
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
              <option value="bn">BN</option>
            </select>

            <Link to="/profile" className="fh-header-icon-btn" aria-label="Profile and settings">
              <Icon name="user" size={17} />
            </Link>
          </div>
        </div>
      </header>

      {!hideSubnav && (
        <nav className="fh-subnav" aria-label="Primary navigation">
          <div className="fh-subnav-inner">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`fh-subnav-link ${isRouteActive(item.to) ? 'active' : ''}`}
              >
                <Icon name={item.icon} size={13.5} />
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}

      {state.uiStateOverride === 'offline' && (
        <OfflineBanner onReconnect={() => store.setUiStateOverride('default')} />
      )}
      {state.uiStateOverride === 'slow' && (
        <SlowNetworkBar
          liteMode={state.liteMode}
          onToggleLite={() => store.setLiteMode(!state.liteMode)}
          onDismiss={() => store.setUiStateOverride('default')}
        />
      )}

      <main className="fh-main-wrap">
        <ActiveUiStatePreview
          mode={state.uiStateOverride}
          onReset={() => store.setUiStateOverride('default')}
          onOpenLocation={() => setHubModalOpen(true)}
        />
        {state.uiStateOverride === 'loading' ||
        state.uiStateOverride === 'empty' ||
        state.uiStateOverride === 'error' ||
        state.uiStateOverride === 'no-results' ||
        state.uiStateOverride === 'success' ? null : showCartRail ? (
          <div className="fh-main-with-rail">
            <div className="fh-page-stack">{children}</div>
            <CartRail />
          </div>
        ) : (
          <div className="fh-page-stack">{children}</div>
        )}
      </main>

      <footer className="fh-footer">
        <div className="fh-footer-inner">
          <div>
            <BrandLogo theme={state.theme} size={36} withTagline />
            <p style={{ margin: '12px 0 0', fontSize: 13, color: 'var(--fh-ink-muted)', maxWidth: 320, lineHeight: 1.55 }}>
              Morning-harvested vegetables, Brahmaputra river fish, chilled dairy, and Assam pantry staples delivered from six local hubs in Guwahati.
            </p>
          </div>
          <div>
            <h4>Shop Fresh</h4>
            <ul>
              <li><Link to="/shop">Storefront Feed</Link></li>
              <li><Link to="/categories">All 9 Departments</Link></li>
              <li><Link to="/stores">Local Hub Directory</Link></li>
              <li><Link to="/brands">Assam & Regional Brands</Link></li>
              <li><Link to="/blog">Fresh Harvest Journal</Link></li>
            </ul>
          </div>
          <div>
            <h4>Your Account</h4>
            <ul>
              <li><Link to="/orders">Orders & Live Tracking</Link></li>
              <li><Link to="/wallet">Wallet & Top-up Bonus</Link></li>
              <li><Link to="/rewards">Loyalty Points</Link></li>
              <li><Link to="/referral">Refer & Earn</Link></li>
              <li><Link to="/support">Help Desk & Tickets</Link></li>
            </ul>
          </div>
          <div>
            <h4>Legal & Trust</h4>
            <ul>
              <li><Link to="/legal/terms-of-service">{t.legal.tos}</Link></li>
              <li><Link to="/legal/privacy-policy">{t.legal.privacy}</Link></li>
              <li><Link to="/legal/refund-policy">{t.legal.refund}</Link></li>
              <li><Link to="/legal/return-policy">{t.legal.returnPolicy}</Link></li>
              <li><Link to="/legal/cancellation-policy">{t.legal.cancellation}</Link></li>
              <li><Link to="/legal/about-freshlyhub">{t.legal.about}</Link></li>
            </ul>
          </div>
        </div>
        <div className="fh-footer-bottom">
          <span>2026 {t.legal.rightsReserved}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
            <Link to="/maintenance">Maintenance Preview</Link>
            <Link to="/settings">Preferences</Link>
          </span>
        </div>
      </footer>

      <CartCapsule />

      <nav className="fh-bottom-nav" aria-label="Mobile navigation">
        {[
          { to: '/shop', label: t.nav.home, icon: 'home' },
          { to: '/categories', label: t.nav.categories, icon: 'categories' },
          { to: '/search', label: t.nav.search, icon: 'search' },
          { to: '/orders', label: t.nav.orders, icon: 'box' },
          { to: '/cart', label: `${t.nav.cart} (${bill.itemCount})`, icon: 'bag' },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`fh-bottom-nav-item ${isRouteActive(item.to) ? 'active' : ''}`}
          >
            <Icon name={item.icon} size={19} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      <HubLocationModal open={hubModalOpen} onClose={() => setHubModalOpen(false)} />
      <UiStateSwitcher />

      {state.lastToast && (
        <div className="fh-toast" role="status">
          <Icon
            name={
              state.lastToast.tone === 'success'
                ? 'check'
                : state.lastToast.tone === 'warning'
                  ? 'warning'
                  : 'info'
            }
            size={16}
            color={
              state.lastToast.tone === 'success'
                ? '#4EB378'
                : state.lastToast.tone === 'warning'
                  ? '#E5AE4E'
                  : '#F7F6F0'
            }
          />
          <span>{state.lastToast.message}</span>
        </div>
      )}
    </div>
  );
};
