import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { UiStateMode } from '@freshlyhub/shared';
import { useFreshlyStore } from '../hooks/useFreshlyStore';
import { Icon } from './Icon';

/* 1. Loading State: Shape-Matched Skeleton Loaders */
export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <div className="fh-product-grid" aria-busy="true" aria-label="Loading products">
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="fh-panel" style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="fh-skeleton" style={{ aspectRatio: '1 / 0.88', width: '100%' }} />
        <div className="fh-skeleton" style={{ height: 12, width: '55%' }} />
        <div className="fh-skeleton" style={{ height: 16, width: '90%' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
          <div className="fh-skeleton" style={{ height: 20, width: 54 }} />
          <div className="fh-skeleton" style={{ height: 30, width: 68 }} />
        </div>
      </div>
    ))}
  </div>
);

export const PdpSkeleton: React.FC = () => (
  <div className="fh-grid-2" aria-busy="true" aria-label="Loading product details">
    <div className="fh-skeleton" style={{ aspectRatio: '1 / 1', width: '100%', borderRadius: 14 }} />
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="fh-skeleton" style={{ height: 18, width: '40%' }} />
      <div className="fh-skeleton" style={{ height: 34, width: '85%' }} />
      <div className="fh-skeleton" style={{ height: 22, width: '55%' }} />
      <div className="fh-skeleton" style={{ height: 80, width: '100%' }} />
      <div className="fh-skeleton" style={{ height: 48, width: '65%' }} />
    </div>
  </div>
);

export const CartSkeleton: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} aria-busy="true">
    {Array.from({ length: 3 }).map((_, idx) => (
      <div key={idx} className="fh-panel" style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 14 }}>
        <div className="fh-skeleton" style={{ width: 64, height: 64, flexShrink: 0 }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="fh-skeleton" style={{ height: 16, width: '68%' }} />
          <div className="fh-skeleton" style={{ height: 12, width: '38%' }} />
        </div>
        <div className="fh-skeleton" style={{ width: 82, height: 32 }} />
      </div>
    ))}
  </div>
);

export const TrackingSkeleton: React.FC = () => (
  <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }} aria-busy="true">
    <div className="fh-skeleton" style={{ height: 160, width: '100%' }} />
    <div className="fh-skeleton" style={{ height: 22, width: '45%' }} />
    <div className="fh-skeleton" style={{ height: 16, width: '75%' }} />
    <div className="fh-skeleton" style={{ height: 16, width: '60%' }} />
  </div>
);

/* 2. Empty State */
export const EmptyStateCard: React.FC<{
  icon?: string;
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}> = ({ icon = 'bag', title, description, actionLabel = 'Browse Fresh Picks', actionTo = '/shop', onAction }) => (
  <div className="fh-state-card">
    <div className="fh-state-icon">
      <Icon name={icon} size={24} />
    </div>
    <h3 className="fh-display" style={{ margin: 0, fontSize: 20 }}>{title}</h3>
    <p style={{ margin: 0, color: 'var(--fh-ink-muted)', maxWidth: 420 }}>{description}</p>
    {onAction ? (
      <button type="button" className="fh-btn fh-btn-primary" onClick={onAction}>
        {actionLabel}
      </button>
    ) : (
      <Link to={actionTo} className="fh-btn fh-btn-primary">
        {actionLabel}
      </Link>
    )}
  </div>
);

/* 3. Error State */
export const ErrorStateCard: React.FC<{
  title?: string;
  cause?: string;
  fixStep?: string;
  onRetry?: () => void;
}> = ({
  title = 'We could not reach the hub service',
  cause = 'Our inventory endpoint timed out before replying. Your basket and saved items are safe.',
  fixStep = 'Tap Retry Now to refresh live stock, or reach support if the timeout repeats.',
  onRetry,
}) => {
  const { store } = useFreshlyStore();
  return (
    <div className="fh-state-card">
      <div className="fh-state-icon danger">
        <Icon name="error" size={24} />
      </div>
      <h3 className="fh-display" style={{ margin: 0, fontSize: 20 }}>{title}</h3>
      <p style={{ margin: 0, color: 'var(--fh-ink-secondary)', maxWidth: 440 }}>{cause}</p>
      <p style={{ margin: 0, fontSize: 12.5, color: 'var(--fh-ink-muted)' }}>{fixStep}</p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          type="button"
          className="fh-btn fh-btn-primary"
          onClick={onRetry ?? (() => store.setUiStateOverride('default'))}
        >
          <Icon name="refresh" size={15} />
          Retry Now
        </button>
        <Link to="/support" className="fh-btn fh-btn-outline">
          Contact Support
        </Link>
      </div>
    </div>
  );
};

/* 4. No Internet State Banner (keeps cached content visible) */
export const OfflineBanner: React.FC<{ onReconnect: () => void }> = ({ onReconnect }) => (
  <div className="fh-banner-offline" role="status">
    <div className="fh-banner-strip">
      <span className="fh-banner-info">
        <Icon name="wifi-off" size={16} color="var(--fh-warning)" />
        <span>
          <strong>You are offline.</strong> Showing cached catalog and basket. Saved lists and bill review still work offline.
        </span>
      </span>
      <button type="button" className="fh-btn fh-btn-sm fh-btn-outline" onClick={onReconnect}>
        <Icon name="refresh" size={13} />
        Try Reconnecting
      </button>
    </div>
  </div>
);

/* 5. Slow Network Progress Bar + Lite Mode Offer */
export const SlowNetworkBar: React.FC<{
  liteMode: boolean;
  onToggleLite: () => void;
  onDismiss: () => void;
}> = ({ liteMode, onToggleLite, onDismiss }) => (
  <div className="fh-slow-progress-wrap" role="status">
    <div className="fh-slow-progress-bar">
      <div className="fh-slow-progress-fill" style={{ width: liteMode ? '100%' : '62%' }} />
    </div>
    <div className="fh-banner-strip">
      <span className="fh-banner-info">
        <Icon name="clock-eta" size={15} color="var(--fh-vermilion)" />
        <span>
          {liteMode
            ? 'Lite Mode active: crisp color tiles loaded to conserve bandwidth.'
            : 'Slow connection detected (62% loaded). Switch to Lite Mode to skip heavy photos.'}
        </span>
      </span>
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="fh-btn fh-btn-sm fh-btn-vermilion" onClick={onToggleLite}>
          {liteMode ? 'Restore Full Photos' : 'Enable Lite Mode'}
        </button>
        <button type="button" className="fh-btn fh-btn-sm fh-btn-outline" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  </div>
);

/* 6. No Search Results State */
export const NoSearchResultsCard: React.FC<{
  query: string;
  suggestions: string[];
  onSelectSuggestion: (term: string) => void;
  onReset: () => void;
}> = ({ query, suggestions, onSelectSuggestion, onReset }) => (
  <div className="fh-state-card">
    <div className="fh-state-icon">
      <Icon name="search" size={24} />
    </div>
    <h3 className="fh-display" style={{ margin: 0, fontSize: 20 }}>
      No matches for &quot;{query || 'your filters'}&quot;
    </h3>
    <p style={{ margin: 0, color: 'var(--fh-ink-muted)', maxWidth: 420 }}>
      Try one of these closely matching staples from your Guwahati hub instead of starting over.
    </p>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
      {suggestions.map((term) => (
        <button
          key={term}
          type="button"
          className="fh-chip-btn"
          onClick={() => onSelectSuggestion(term)}
        >
          {term}
        </button>
      ))}
    </div>
    <button type="button" className="fh-btn fh-btn-outline" onClick={onReset}>
      Clear Filters
    </button>
  </div>
);

/* 7. Permission Denied Modal */
export const PermissionDeniedModal: React.FC<{
  permission?: string;
  onManualFallback: () => void;
  onClose: () => void;
}> = ({ permission = 'Location', onManualFallback, onClose }) => (
  <div className="fh-modal-backdrop" role="dialog" aria-modal="true" aria-label="Permission denied">
    <div className="fh-modal" style={{ maxWidth: 440 }}>
      <div className="fh-modal-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="fh-state-icon warning" style={{ width: 40, height: 40 }}>
            <Icon name="location-pin" size={19} />
          </span>
          <h3 className="fh-modal-title">{permission} access denied</h3>
        </div>
        <button type="button" onClick={onClose} aria-label="Close">
          <Icon name="close" size={18} />
        </button>
      </div>
      <p style={{ color: 'var(--fh-ink-secondary)', marginTop: 0 }}>
        We ask for {permission.toLowerCase()} only to match your nearest FreshlyHub store and display accurate arrival minutes. Nothing is tracked in the background.
      </p>
      <p style={{ fontSize: 12.5, color: 'var(--fh-ink-muted)' }}>
        You can re-enable {permission.toLowerCase()} in browser site settings, or type a 6-digit pincode directly right now.
      </p>
      <div style={{ display: 'flex', gap: 10, marginTop: 18, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        <button type="button" className="fh-btn fh-btn-outline" onClick={onClose}>
          Close
        </button>
        <button type="button" className="fh-btn fh-btn-primary" onClick={onManualFallback}>
          Enter Pincode Manually
        </button>
      </div>
    </div>
  </div>
);

/* 8. Session Expired Modal (preserves draft + 1-click restore) */
export const SessionExpiredModal: React.FC<{ onRestore: () => void; onGuest: () => void }> = ({
  onRestore,
  onGuest,
}) => {
  const { state } = useFreshlyStore();
  const draftNote =
    state.sessionExpiredDraft?.note ||
    'Your basket, coupon selection, and doorstep delivery instructions were saved before timeout.';

  return (
    <div className="fh-modal-backdrop" role="dialog" aria-modal="true" aria-label="Session expired">
      <div className="fh-modal" style={{ maxWidth: 460 }}>
        <div className="fh-modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="fh-state-icon warning" style={{ width: 40, height: 40 }}>
              <Icon name="lock" size={19} />
            </span>
            <h3 className="fh-modal-title">Session paused for security</h3>
          </div>
        </div>
        <p style={{ color: 'var(--fh-ink-secondary)', marginTop: 0 }}>{draftNote}</p>
        <div className="fh-panel-sunken" style={{ marginBottom: 16, fontSize: 12.5 }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>Saved Draft Snapshot</div>
          <div>Items kept in basket: <strong className="fh-mono">{state.cart.length}</strong></div>
          <div>Coupon preserved: <strong className="fh-mono">{state.appliedCouponCode || 'None'}</strong></div>
          <div>Route: <strong className="fh-mono">{state.sessionExpiredDraft?.route || '/checkout'}</strong></div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button type="button" className="fh-btn fh-btn-outline" onClick={onGuest}>
            Continue as Guest
          </button>
          <button type="button" className="fh-btn fh-btn-primary" onClick={onRestore}>
            <Icon name="refresh" size={15} />
            Restore Session & Draft
          </button>
        </div>
      </div>
    </div>
  );
};

/* 9. Form Validation Inline Helper */
export const FieldError: React.FC<{ message?: string | null }> = ({ message }) => {
  if (!message) return null;
  return (
    <span className="fh-field-error" role="alert">
      <Icon name="warning" size={13} />
      {message}
    </span>
  );
};

/* 10. Success Confirmation Card */
export const SuccessStateCard: React.FC<{
  title?: string;
  message?: string;
  referenceId?: string;
  nextActionLabel?: string;
  nextActionTo?: string;
  onReset?: () => void;
}> = ({
  title = 'Action confirmed',
  message = 'Everything is saved and confirmed at your Guwahati Club hub. You can track progress or return to shopping.',
  referenceId = 'FH-REF-2026-8841',
  nextActionLabel = 'Track Orders',
  nextActionTo = '/orders',
  onReset,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referenceId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fh-state-card">
      <div className="fh-state-icon success">
        <Icon name="shield-check" size={26} />
      </div>
      <h3 className="fh-display" style={{ margin: 0, fontSize: 22 }}>{title}</h3>
      <p style={{ margin: 0, color: 'var(--fh-ink-secondary)', maxWidth: 440 }}>{message}</p>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '7px 14px', borderRadius: 10, background: 'var(--fh-surface-sunken)', border: '1px solid var(--fh-border)' }}>
        <span className="fh-mono" style={{ fontSize: 13, fontWeight: 700 }}>{referenceId}</span>
        <button type="button" onClick={handleCopy} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, fontWeight: 600, color: 'var(--fh-forest)' }}>
          <Icon name={copied ? 'check' : 'copy'} size={13} />
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to={nextActionTo} className="fh-btn fh-btn-primary">
          {nextActionLabel}
        </Link>
        {onReset && (
          <button type="button" className="fh-btn fh-btn-outline" onClick={onReset}>
            Back to Live View
          </button>
        )}
      </div>
    </div>
  );
};

/* Route-level UI State Overlay Banner when previewing via UiStateSwitcher */
export const ActiveUiStatePreview: React.FC<{
  mode: UiStateMode;
  onReset: () => void;
  onOpenLocation: () => void;
}> = ({ mode, onReset, onOpenLocation }) => {
  const { store } = useFreshlyStore();

  if (mode === 'default' || mode === 'offline' || mode === 'slow') return null;

  if (mode === 'loading') {
    return (
      <div style={{ marginBottom: 20 }}>
        <ProductGridSkeleton count={8} />
      </div>
    );
  }
  if (mode === 'empty') {
    return (
      <EmptyStateCard
        title="No items in this view yet"
        description="Nothing has been added here yet. Browse morning greens, river fish, or Assam pantry staples to fill this screen."
        actionLabel="Return to Live Catalog"
        onAction={onReset}
      />
    );
  }
  if (mode === 'error') {
    return <ErrorStateCard onRetry={onReset} />;
  }
  if (mode === 'no-results') {
    return (
      <NoSearchResultsCard
        query="dragonfruit xyz"
        suggestions={['Rohu steaks', 'Malai paneer', 'Kaji Nemu', 'Joha rice', 'Assam tea']}
        onSelectSuggestion={() => onReset()}
        onReset={onReset}
      />
    );
  }
  if (mode === 'permission-denied') {
    return (
      <PermissionDeniedModal
        permission="Location"
        onManualFallback={() => {
          onReset();
          onOpenLocation();
        }}
        onClose={onReset}
      />
    );
  }
  if (mode === 'session-expired') {
    return (
      <SessionExpiredModal
        onRestore={() => store.restoreSessionAndDraft()}
        onGuest={onReset}
      />
    );
  }
  if (mode === 'validation-error') {
    return (
      <div className="fh-panel" style={{ borderColor: 'var(--fh-danger-border)', background: 'var(--fh-danger-bg)', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <strong style={{ color: 'var(--fh-danger)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Icon name="warning" size={16} />
              Inline Form Validation Preview
            </strong>
            <span style={{ fontSize: 13, color: 'var(--fh-ink-secondary)' }}>
              Every form validates right as you type. Example:
            </span>
            <FieldError message="Enter a valid 6-digit Indian pincode (example: 781003)." />
          </div>
          <button type="button" className="fh-btn fh-btn-sm fh-btn-outline" onClick={onReset}>
            Dismiss Preview
          </button>
        </div>
      </div>
    );
  }
  if (mode === 'success') {
    return (
      <SuccessStateCard
        title="Order confirmed and queued"
        message="Your basket is reserved at Guwahati Club Master Hub with chilled packing. Handover OTP is ready inside your tracker."
        referenceId="FH-2026-2041"
        nextActionLabel="Open Live Tracker"
        nextActionTo="/orders/ord-live-2041/track"
        onReset={onReset}
      />
    );
  }
  return null;
};
