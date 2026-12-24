import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HUB_STORES,
  validateEmail,
  validateOtp,
  validatePasswordStrength,
  validatePhone,
  validatePincode,
} from '@freshlyhub/shared';
import { AppShell } from '../components/AppShell';
import { BrandLogo } from '../components/BrandLogo';
import { Icon } from '../components/Icon';
import { FieldError } from '../components/StateViews';
import { useFreshlyStore } from '../hooks/useFreshlyStore';

const PREFS = [
  'Fresh Produce',
  'River Fish',
  'Local Assam Specials',
  'Dairy & Paneer',
  'Organic Staples',
  'Cold Brew & Snacks',
  'Meat & Eggs',
  'Bakery',
];

export const OnboardingPage: React.FC = () => {
  const { state, store, t } = useFreshlyStore();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [authTab, setAuthTab] = useState<'otp' | 'email'>('otp');
  const [phone, setPhone] = useState('9864012345');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showReferral, setShowReferral] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [pincode, setPincode] = useState(state.activePincode);
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  const slides = [
    {
      title: t.onboarding.slide1Title,
      sub: t.onboarding.slide1Sub,
      icon: 'leaf',
      badge: 'STEP 1 OF 3',
      color: '#E3F0E7',
    },
    {
      title: t.onboarding.slide2Title,
      sub: t.onboarding.slide2Sub,
      icon: 'store-hub',
      badge: 'STEP 2 OF 3',
      color: '#EFECE3',
    },
    {
      title: t.onboarding.slide3Title,
      sub: t.onboarding.slide3Sub,
      icon: 'shield-check',
      badge: 'STEP 3 OF 3',
      color: '#FBEAE2',
    },
  ];

  const handleSendOtp = () => {
    const check = validatePhone(phone);
    if (!check.valid) {
      setErrors((e) => ({ ...e, phone: check.error ?? 'Invalid number' }));
      return;
    }
    setErrors((e) => ({ ...e, phone: null }));
    setOtpSent(true);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const pCheck = validatePhone(phone);
    const oCheck = validateOtp(otp, 4);
    if (!pCheck.valid || !oCheck.valid) {
      setErrors({
        phone: pCheck.error ?? null,
        otp: oCheck.error ?? null,
      });
      return;
    }
    store.signInWithPhone(phone);
    setErrors({});
    navigate('/shop');
  };

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const eCheck = validateEmail(email);
    const pwCheck = validatePasswordStrength(password);
    if (!eCheck.valid || !pwCheck.valid) {
      setErrors({
        email: eCheck.error ?? null,
        password: pwCheck.error ?? null,
      });
      return;
    }
    store.updateProfile({ email });
    store.signInWithPhone('9864012345');
    navigate('/shop');
  };

  const handleApplyPin = () => {
    const check = validatePincode(pincode);
    if (!check.valid) {
      setErrors((e) => ({ ...e, pincode: check.error ?? 'Invalid pincode' }));
      return;
    }
    setErrors((e) => ({ ...e, pincode: null }));
    store.setActivePincode(pincode);
  };

  const slide = slides[step];
  const pwStrength = validatePasswordStrength(password);

  return (
    <AppShell hideSubnav>
      <div className="fh-container-narrow" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <BrandLogo theme={state.theme} size={36} withTagline />
          <Link to="/shop" className="fh-btn fh-btn-sm fh-btn-outline">
            {t.onboarding.skip} to Storefront
          </Link>
        </div>

        <div className="fh-grid-2">
          {/* Interactive 3-step Carousel */}
          <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
            <div>
              <div
                style={{
                  borderRadius: 12,
                  background: slide.color,
                  border: '1px solid var(--fh-border)',
                  padding: '28px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 10,
                  marginBottom: 16,
                }}
              >
                <span className="fh-chip fh-chip-forest fh-mono" style={{ fontSize: 10.5 }}>{slide.badge}</span>
                <div style={{ width: 64, height: 64, borderRadius: 16, background: '#FDFCF9', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--fh-border)' }}>
                  <Icon name={slide.icon} size={30} color="#0B4631" />
                </div>
              </div>
              <h1 className="fh-display" style={{ margin: 0, fontSize: 24, lineHeight: 1.15 }}>
                {slide.title}
              </h1>
              <p style={{ margin: '8px 0 0', fontSize: 14, color: 'var(--fh-ink-secondary)', lineHeight: 1.55 }}>
                {slide.sub}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setStep(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    style={{
                      width: idx === step ? 24 : 8,
                      height: 8,
                      borderRadius: 'var(--fh-radius-pill)',
                      background: idx === step ? 'var(--fh-forest)' : 'var(--fh-border-strong)',
                      transition: 'width 200ms',
                    }}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {step > 0 && (
                  <button type="button" className="fh-btn fh-btn-sm fh-btn-outline" onClick={() => setStep(step - 1)}>
                    Back
                  </button>
                )}
                <button
                  type="button"
                  className="fh-btn fh-btn-sm fh-btn-primary"
                  onClick={() => setStep((s) => (s + 1) % slides.length)}
                >
                  {step === slides.length - 1 ? 'Replay Tour' : t.onboarding.next}
                </button>
              </div>
            </div>
          </div>

          {/* Auth Card */}
          <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="fh-tabs">
              <button
                type="button"
                className={`fh-chip-btn ${authTab === 'otp' ? 'active' : ''}`}
                onClick={() => setAuthTab('otp')}
              >
                <Icon name="phone" size={14} />
                Phone OTP
              </button>
              <button
                type="button"
                className={`fh-chip-btn ${authTab === 'email' ? 'active' : ''}`}
                onClick={() => setAuthTab('email')}
              >
                <Icon name="lock" size={14} />
                Email & Password
              </button>
            </div>

            {authTab === 'otp' ? (
              <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="fh-field">
                  <label className="fh-label" htmlFor="onb-phone">{t.auth.phoneLabel}</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      id="onb-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className={`fh-input fh-mono ${errors.phone ? 'invalid' : ''}`}
                    />
                    <button type="button" className="fh-btn fh-btn-soft" onClick={handleSendOtp}>
                      {otpSent ? 'Resend' : t.auth.sendOtp}
                    </button>
                  </div>
                  <FieldError message={errors.phone} />
                </div>

                {otpSent && (
                  <div className="fh-field">
                    <label className="fh-label" htmlFor="onb-otp">{t.auth.otpLabel} (demo: enter any 4 digits)</label>
                    <input
                      id="onb-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="4821"
                      className={`fh-input fh-mono ${errors.otp ? 'invalid' : ''}`}
                    />
                    <FieldError message={errors.otp} />
                  </div>
                )}

                <div>
                  <button
                    type="button"
                    style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--fh-forest)' }}
                    onClick={() => setShowReferral((v) => !v)}
                  >
                    {showReferral ? 'Hide referral code' : 'Have a referral code?'}
                  </button>
                  {showReferral && (
                    <input
                      type="text"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                      placeholder="FRESH-ROHAN75"
                      className="fh-input fh-mono"
                      style={{ marginTop: 6 }}
                    />
                  )}
                </div>

                <button type="submit" className="fh-btn fh-btn-primary fh-btn-block" disabled={!otpSent}>
                  {t.auth.verifyOtp}
                </button>
              </form>
            ) : (
              <form onSubmit={handleEmailLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="fh-field">
                  <label className="fh-label" htmlFor="onb-email">Email Address</label>
                  <input
                    id="onb-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={`fh-input ${errors.email ? 'invalid' : ''}`}
                  />
                  <FieldError message={errors.email} />
                </div>
                <div className="fh-field">
                  <label className="fh-label" htmlFor="onb-pass">{t.auth.passwordLabel}</label>
                  <input
                    id="onb-pass"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="8+ chars, upper, lower & number"
                    className={`fh-input ${errors.password ? 'invalid' : ''}`}
                  />
                  <span className="fh-field-hint">
                    Strength: <strong>{pwStrength.label}</strong>
                  </span>
                  <FieldError message={errors.password} />
                </div>
                <button type="submit" className="fh-btn fh-btn-primary fh-btn-block">
                  {t.auth.signIn}
                </button>
              </form>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="fh-btn fh-btn-outline"
                style={{ flex: 1 }}
                onClick={() => {
                  store.signInWithPhone('9864012345', 'Rohan Sharma');
                  navigate('/shop');
                }}
              >
                Google
              </button>
              <button
                type="button"
                className="fh-btn fh-btn-outline"
                style={{ flex: 1 }}
                onClick={() => {
                  store.signInWithPhone('9864012345', 'Rohan Sharma');
                  navigate('/shop');
                }}
              >
                Apple
              </button>
            </div>

            <button
              type="button"
              className="fh-btn fh-btn-soft fh-btn-block"
              onClick={() => {
                store.signInAsGuest();
                navigate('/shop');
              }}
            >
              {t.auth.guestContinue}
            </button>
            <p style={{ margin: 0, fontSize: 11, color: 'var(--fh-ink-muted)', textAlign: 'center' }}>
              Production auth binds HttpOnly cookies server-side. No tokens are stored in localStorage.
            </p>
          </div>
        </div>

        {/* Location Setup & Taste Preferences */}
        <div className="fh-grid-2">
          <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>Pick your starting hub</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="781003"
                className={`fh-input fh-mono ${errors.pincode ? 'invalid' : ''}`}
              />
              <button type="button" className="fh-btn fh-btn-primary" onClick={handleApplyPin}>
                Apply
              </button>
            </div>
            <FieldError message={errors.pincode} />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {HUB_STORES.slice(0, 4).map((hub) => (
                <button
                  key={hub.id}
                  type="button"
                  className={`fh-chip-btn ${state.activeHubId === hub.id ? 'active' : ''}`}
                  onClick={() => store.setActiveHub(hub.id)}
                >
                  {hub.area} ({hub.etaMins}m)
                </button>
              ))}
            </div>
          </div>

          <div className="fh-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 className="fh-display" style={{ margin: 0, fontSize: 18 }}>{t.onboarding.prefsTitle}</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {PREFS.map((label) => {
                const selected = state.selectedPreferences.includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    className={`fh-chip-btn ${selected ? 'active' : ''}`}
                    onClick={() => store.togglePreference(label)}
                  >
                    {selected && <Icon name="check" size={13} />}
                    {label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="fh-btn fh-btn-primary"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => {
                store.completeOnboarding(state.selectedPreferences);
                navigate('/shop');
              }}
            >
              {t.onboarding.getStarted}
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
};
