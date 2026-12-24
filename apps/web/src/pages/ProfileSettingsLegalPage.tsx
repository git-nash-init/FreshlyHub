import React, { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  type Currency,
  LEGAL_DOCS,
  type Locale,
  sanitizeText,
  validateEmail,
} from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { Icon } from '../components/Icon';
import { FieldError } from '../components/StateViews';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

const SLUG_ALIAS: Record<string, string> = {
  terms: 'terms-of-service',
  privacy: 'privacy-policy',
  refund: 'refund-policy',
  return: 'return-policy',
  cancellation: 'cancellation-policy',
  about: 'about-freshlyhub',
};

export const ProfileSettingsLegalPage: React.FC = () => {
  const { state, store, t } = useFreshlyStore();
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const path = location.pathname;

  const [name, setName] = useState(state.user.name);
  const [email, setEmail] = useState(state.user.email);
  const [phone, setPhone] = useState(state.user.phone);
  const [emailErr, setEmailErr] = useState<string | null>(null);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);

  if (path.startsWith('/maintenance')) {
    return (
      <AppShell hideSubnav>
        <div className="fh-state-card" style={{ maxWidth: 580, margin: '40px auto' }}>
          <div className="fh-state-icon warning">
            <Icon name="clock-eta" size={26} />
          </div>
          <h1 className="fh-display" style={{ margin: 0, fontSize: 28 }}>Scheduled cold-room refresh</h1>
          <p style={{ margin: 0, color: 'var(--fh-ink-secondary)' }}>
            We are updating Guwahati hub stock sync for faster morning deliveries. Your cart, wallet balance, and open orders remain completely safe.
          </p>
          <span className="fh-chip fh-chip-warning fh-mono">Est. recovery: 15 mins</span>
          <Link to="/shop" className="fh-btn fh-btn-primary">Return to Storefront</Link>
        </div>
      </AppShell>
    );
  }

  if (path.startsWith('/legal')) {
    const resolvedSlug = SLUG_ALIAS[slug ?? ''] ?? slug ?? 'terms-of-service';
    const doc = LEGAL_DOCS.find((d) => d.slug === resolvedSlug) ?? LEGAL_DOCS[0];

    return (
      <AppShell>
        <div className="fh-split-explorer">
          <aside className="fh-cat-rail" aria-label="Legal policies">
            {LEGAL_DOCS.map((item) => (
              <Link
                key={item.slug}
                to={`/legal/${item.slug}`}
                className={`fh-cat-rail-btn ${item.slug === doc.slug ? 'active' : ''}`}
              >
                <Icon name="doc-legal" size={15} />
                <span>{item.title}</span>
              </Link>
            ))}
          </aside>
          <article className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <span className="fh-chip fh-chip-forest fh-mono">Effective {doc.effectiveDate}</span>
              <h1 className="fh-display" style={{ margin: '10px 0 6px', fontSize: 28 }}>{doc.title}</h1>
              <p style={{ margin: 0, color: 'var(--fh-ink-secondary)' }}>{doc.summary}</p>
            </div>
            {doc.sections.map((sec) => (
              <section key={sec.heading} style={{ borderTop: '1px solid var(--fh-border)', paddingTop: 14 }}>
                <h2 className="fh-display" style={{ margin: '0 0 8px', fontSize: 18 }}>{sec.heading}</h2>
                {sec.body.map((para) => (
                  <p key={para} style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--fh-ink-secondary)', lineHeight: 1.6 }}>
                    {para}
                  </p>
                ))}
              </section>
            ))}
          </article>
        </div>
      </AppShell>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateEmail(email);
    if (!check.valid) {
      setEmailErr(check.error ?? 'Invalid email');
      return;
    }
    setEmailErr(null);
    store.updateProfile({
      name: sanitizeText(name, 80),
      email: sanitizeText(email, 120),
      phone: sanitizeText(phone, 20),
    });
  };

  return (
    <AppShell>
      <div className="fh-container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <h1 className="fh-section-title" style={{ fontSize: 26 }}>
            {path.startsWith('/settings') ? t.settings.title : 'Account & Preferences'}
          </h1>
          <span className="fh-chip fh-chip-forest">
            {state.user.memberTier === 'fresh_club' ? 'Fresh Club Member' : 'Standard'}
          </span>
        </div>

        <form onSubmit={handleSaveProfile} className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>Profile Details</h2>
          <div className="fh-grid-2">
            <div className="fh-field">
              <label className="fh-label">Full Name</label>
              <input className="fh-input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="fh-field">
              <label className="fh-label">Phone</label>
              <input className="fh-input fh-mono" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
          <div className="fh-field">
            <label className="fh-label">Email Address</label>
            <input className={`fh-input ${emailErr ? 'invalid' : ''}`} value={email} onChange={(e) => setEmail(e.target.value)} />
            <FieldError message={emailErr} />
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="submit" className="fh-btn fh-btn-primary">Save Profile</button>
            <button type="button" className="fh-btn fh-btn-outline" onClick={() => store.signOut()}>
              {t.auth.signOut}
            </button>
          </div>
        </form>

        <div className="fh-panel fh-grid-2">
          <div className="fh-field">
            <label className="fh-label">{t.settings.language}</label>
            <select className="fh-select" value={state.locale} onChange={(e) => store.setLocale(e.target.value as Locale)}>
              <option value="en">English (EN)</option>
              <option value="hi">Hindi (HI)</option>
              <option value="bn">Bengali (BN)</option>
            </select>
          </div>
          <div className="fh-field">
            <label className="fh-label">{t.settings.currency}</label>
            <select className="fh-select" value={state.currency} onChange={(e) => store.setCurrency(e.target.value as Currency)}>
              <option value="INR">Indian Rupee (₹ INR)</option>
              <option value="USD">US Dollar ($ USD)</option>
            </select>
          </div>
          <div className="fh-field">
            <label className="fh-label">{t.settings.appearance}</label>
            <button type="button" className="fh-btn fh-btn-outline" onClick={() => store.toggleTheme()}>
              <Icon name={state.theme === 'light' ? 'moon' : 'sun'} size={16} />
              {state.theme === 'light' ? 'Switch to Forest Dark' : 'Switch to Cream Ivory Light'}
            </button>
          </div>
          <div className="fh-field">
            <label className="fh-label">{t.settings.liteMode}</label>
            <button type="button" className="fh-btn fh-btn-soft" onClick={() => store.setLiteMode(!state.liteMode)}>
              {state.liteMode ? 'Disable Lite Mode' : 'Enable Lite Mode'}
            </button>
          </div>
        </div>

        <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>Legal, Version & Account Safety</h2>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {LEGAL_DOCS.map((doc) => (
              <Link key={doc.slug} to={`/legal/${doc.slug}`} className="fh-chip">
                {doc.title}
              </Link>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--fh-border)', flexWrap: 'wrap', gap: 10 }}>
            <span className="fh-mono" style={{ fontSize: 12, color: 'var(--fh-ink-muted)' }}>
              FreshlyHub Web 2.0.0 : Vite 6 + React 19
            </span>
            <button
              type="button"
              className="fh-btn fh-btn-sm fh-btn-danger"
              onClick={() => setConfirmDeleteAccount(true)}
            >
              Delete Account
            </button>
          </div>
          {confirmDeleteAccount && (
            <div
              role="alertdialog"
              aria-label="Confirm account deletion"
              style={{
                marginTop: 8,
                padding: 12,
                borderRadius: 'var(--fh-radius-sm)',
                border: '1px solid var(--fh-danger)',
                background: 'var(--fh-surface-sunken)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: 13, color: 'var(--fh-ink)' }}>
                Request account deletion? Your active orders must settle first.
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="fh-btn fh-btn-sm fh-btn-outline"
                  onClick={() => setConfirmDeleteAccount(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="fh-btn fh-btn-sm fh-btn-danger"
                  onClick={() => {
                    setConfirmDeleteAccount(false);
                    store.signOut();
                  }}
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
};
