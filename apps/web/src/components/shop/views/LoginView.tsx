'use client';

import { DEMO_USER, formatPhone, useAuthStore, validateEmail, validatePhone } from '@freshlyhub/core';
import { Button, ButtonLink, Input, Notice, Skeleton, Spinner, useHydrated, useToast } from '@freshlyhub/ui-web';
import { GoogleLogo } from '@phosphor-icons/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { safeNextPath } from '../checkout-utils';
import { OtpInput } from '../OtpInput';

const RESEND_SECONDS = 30;
const SEND_MS = 700;
const VERIFY_MS = 600;

type Step = 'phone' | 'otp' | 'profile' | 'done';

/** Sign-in on one page: mobile number, then the code, then name and email for a new account. */
export function LoginView() {
  const router = useRouter();
  const toast = useToast();
  const hydrated = useHydrated();
  const next = safeNextPath(useSearchParams().get('next'));
  const user = useAuthStore((s) => s.user);
  const startLogin = useAuthStore((s) => s.startLogin);
  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const completeProfile = useAuthStore((s) => s.completeProfile);
  const continueAsGuest = useAuthStore((s) => s.continueAsGuest);
  const logout = useAuthStore((s) => s.logout);

  const [step, setStep] = useState<Step>('phone');
  const [busy, setBusy] = useState<'send' | 'google' | 'verify' | 'profile' | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Phone
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState<string>();
  // Code
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string>();
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [resent, setResent] = useState(false);
  const codeHelpId = useId();
  // Profile
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profileErrors, setProfileErrors] = useState<{ name?: string; email?: string }>({});

  useEffect(() => {
    if (step !== 'otp' || seconds === 0) return;
    const tick = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(tick);
  }, [step, seconds]);

  const finish = (message: string) => {
    setStep('done');
    toast(message, { tone: 'success' });
    router.replace(next);
  };

  const sendCode = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const problem = validatePhone(phone);
    if (problem) return setPhoneError(problem);
    setPhoneError(undefined);
    setBusy('send');
    // Stands in for the SMS request.
    timer.current = window.setTimeout(() => {
      startLogin(phone);
      setBusy(null);
      setCode('');
      setCodeError(undefined);
      setSeconds(RESEND_SECONDS);
      setResent(false);
      setStep('otp');
    }, SEND_MS);
  };

  const google = () => {
    if (busy) return;
    setBusy('google');
    // Stands in for the Google account chooser. The demo signs in to the seeded account.
    timer.current = window.setTimeout(() => {
      startLogin(DEMO_USER.phone);
      const result = verifyOtp('1234');
      setBusy(null);
      if (result.ok) finish(`Signed in as ${DEMO_USER.name}.`);
    }, SEND_MS);
  };

  const verify = (value: string) => {
    if (busy) return;
    if (!/^\d{4}$/.test(value)) return setCodeError('Enter all 4 digits of the code.');
    setBusy('verify');
    timer.current = window.setTimeout(() => {
      const result = verifyOtp(value);
      setBusy(null);
      if (!result.ok) {
        setCodeError(result.error ?? 'That code is not right. Check the SMS and try again.');
        setCode('');
        return;
      }
      if (result.isNewUser) return setStep('profile');
      const signedIn = useAuthStore.getState().user;
      finish(signedIn?.name ? `Signed in as ${signedIn.name}.` : 'You are signed in.');
    }, VERIFY_MS);
  };

  const resend = () => {
    setSeconds(RESEND_SECONDS);
    setResent(true);
    setCode('');
    setCodeError(undefined);
  };

  const saveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const trimmed = name.trim();
    const errors = {
      name: !trimmed ? 'Enter your name so the delivery partner knows who to ask for.' : trimmed.length < 2 ? 'Enter at least 2 letters.' : undefined,
      email: email.trim() ? validateEmail(email.trim()) : undefined,
    };
    setProfileErrors(errors);
    if (errors.name || errors.email) return;
    setBusy('profile');
    timer.current = window.setTimeout(() => {
      completeProfile({ name: trimmed, email: email.trim() || undefined });
      setBusy(null);
      finish(`Welcome to FreshlyHub, ${trimmed.split(' ')[0]}.`);
    }, 500);
  };

  // ---------- Render ----------

  if (!hydrated) {
    return (
      <Frame>
        <h1 className="sr-only">Sign in</h1>
        <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="mt-2 h-12 w-full" />
          <Skeleton className="h-[52px] w-full" />
        </div>
      </Frame>
    );
  }

  if (step === 'done') {
    return (
      <Frame>
        <div className="flex flex-col items-center gap-3 py-10 text-center" role="status">
          <Spinner className="size-6 text-primary" />
          <h1 className="text-title-md text-ink">You are signed in. Taking you back.</h1>
        </div>
      </Frame>
    );
  }

  // A new account that closed the page before giving a name picks up at the last step.
  const current: Step = user && !user.name ? 'profile' : step;

  if (user && user.name && current !== 'profile') {
    return (
      <Frame>
        <h1 className="text-display-lg text-ink">You are already signed in</h1>
        <p className="mt-2 text-body-md text-body">
          You are signed in as {user.name}, {formatPhone(user.phone)}.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <ButtonLink href={next} size="lg" block>
            {next === '/shop' ? 'Go to the shop' : 'Continue'}
          </ButtonLink>
          <Button
            variant="ghost"
            block
            onClick={() => {
              logout();
              toast('You are signed out. Your cart was cleared.');
            }}
          >
            Sign out and use another number
          </Button>
        </div>
      </Frame>
    );
  }

  if (current === 'profile') {
    return (
      <Frame>
        <h1 className="text-display-lg text-ink">Tell us your name</h1>
        <p className="mt-2 text-body-md text-body">Your number is verified. We use your name on orders and your email for receipts.</p>
        <form onSubmit={saveProfile} noValidate className="mt-6 flex flex-col gap-4">
          <Input
            label="Full name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (profileErrors.name) setProfileErrors((p) => ({ ...p, name: undefined }));
            }}
            error={profileErrors.name}
            autoComplete="name"
            maxLength={60}
            autoFocus
          />
          <Input
            label="Email (optional)"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (profileErrors.email) setProfileErrors((p) => ({ ...p, email: undefined }));
            }}
            error={profileErrors.email}
            autoComplete="email"
            inputMode="email"
            maxLength={80}
          />
          <Button type="submit" size="lg" block loading={busy === 'profile'}>
            Save and continue
          </Button>
        </form>
      </Frame>
    );
  }

  if (current === 'otp') {
    return (
      <Frame>
        <h1 className="text-display-lg text-ink">Enter the code</h1>
        <p className="mt-2 text-body-md text-body">
          We sent a 4-digit code by SMS to <span className="tabular font-semibold text-ink">{formatPhone(phone)}</span>.
        </p>
        <button
          type="button"
          disabled={busy === 'verify'}
          onClick={() => {
            setStep('phone');
            setCodeError(undefined);
          }}
          className="mt-1 inline-flex min-h-11 items-center rounded-xs text-title-sm text-primary underline-offset-2 hover:underline md:min-h-8"
        >
          Change number
        </button>

        <form
          className="mt-4 flex flex-col gap-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            verify(code);
          }}
        >
          <fieldset className="min-w-0">
            <legend className="mb-2 text-title-sm text-ink">4-digit code</legend>
            <OtpInput
              value={code}
              onChange={(v) => {
                setCode(v);
                if (codeError) setCodeError(undefined);
              }}
              onComplete={verify}
              invalid={!!codeError}
              disabled={busy === 'verify'}
              describedBy={codeHelpId}
              autoFocus
            />
            <p id={codeHelpId} role={codeError ? 'alert' : undefined} className={codeError ? 'mt-2 text-body-sm text-error' : 'mt-2 text-caption-sm text-muted'}>
              {codeError ?? 'Demo store: any 4 digits work. 0000 shows the wrong-code message.'}
            </p>
          </fieldset>
          <Button type="submit" size="lg" block loading={busy === 'verify'}>
            Verify and sign in
          </Button>
        </form>

        <div className="mt-4 flex min-h-11 flex-wrap items-center gap-x-2 text-body-sm text-muted">
          {seconds > 0 ? (
            <span className="tabular">
              {resent ? 'A new code is on its way. ' : ''}You can ask for another code in {seconds} {seconds === 1 ? 'second' : 'seconds'}.
            </span>
          ) : (
            <>
              <span>Did not get it?</span>
              <button type="button" onClick={resend} disabled={busy === 'verify'} className="inline-flex min-h-11 items-center rounded-xs text-title-sm text-primary underline-offset-2 hover:underline">
                Resend code
              </button>
            </>
          )}
        </div>
        <p className="sr-only" role="status">
          {resent && seconds === RESEND_SECONDS ? 'A new code is on its way.' : seconds === 0 ? 'You can ask for another code now.' : ''}
        </p>
      </Frame>
    );
  }

  return (
    <Frame>
      <h1 className="text-display-lg text-ink">Sign in or create an account</h1>
      <p className="mt-2 text-body-md text-body">Enter your mobile number. We send a 4-digit code by SMS to confirm it is you.</p>

      <form onSubmit={sendCode} noValidate className="mt-6 flex flex-col gap-4">
        <Input
          label="Mobile number"
          prefix="+91"
          type="tel"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
            if (phoneError) setPhoneError(undefined);
          }}
          error={phoneError}
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="10-digit number"
          inputClassName="tabular"
          autoFocus
        />
        <Button type="submit" size="lg" block loading={busy === 'send'} disabled={busy === 'google'}>
          Send code
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-caption-sm text-muted" role="separator">
        <span className="h-px flex-1 bg-hairline" />
        or
        <span className="h-px flex-1 bg-hairline" />
      </div>

      <div className="flex flex-col gap-2.5">
        <Button variant="secondary" size="lg" block icon={<GoogleLogo className="size-5" weight="bold" aria-hidden="true" />} onClick={google} loading={busy === 'google'} disabled={busy === 'send'}>
          Continue with Google
        </Button>
        <Button
          variant="ghost"
          block
          disabled={!!busy}
          onClick={() => {
            continueAsGuest();
            router.push('/shop');
          }}
        >
          Browse without signing in
        </Button>
      </div>

      <Notice
        tone="info"
        className="mt-6"
        action={
          <Button variant="secondary" size="sm" onClick={() => { setPhone(DEMO_USER.phone); setPhoneError(undefined); }} aria-label="Fill in the demo mobile number">
            Fill
          </Button>
        }
      >
        Demo store. Use <span className="tabular">{formatPhone(DEMO_USER.phone)}</span> to sign in to an account with orders and a wallet, or any other number to start fresh. Any 4 digits work as the code.
        Continue with Google also opens the demo account.
      </Notice>

      <p className="mt-4 text-center text-caption-sm text-muted">
        By continuing you agree to the{' '}
        <Link href="/legal/terms" className="text-primary underline underline-offset-2">
          terms
        </Link>{' '}
        and the{' '}
        <Link href="/legal/privacy" className="text-primary underline underline-offset-2">
          privacy policy
        </Link>
        .
      </p>
    </Frame>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[480px] px-4 py-8 md:py-14">
      <div className="rounded-lg border-hairline md:border md:bg-surface-card md:p-8">{children}</div>
    </div>
  );
}
