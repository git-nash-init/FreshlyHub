'use client';

import { ADMIN_DEMO_LOGIN, useAdminStaff, useAdminStore, validateEmail } from '@freshlyhub/core';
import { Button, Input, Logo, LogoMark, Notice, cn, useHydrated, useToast } from '@freshlyhub/ui-web';
import { Eye, EyeSlash, Headset, Moped, Receipt } from '@phosphor-icons/react';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState, type FormEvent } from 'react';

const FIELD = 'h-12 w-full rounded-sm border bg-canvas px-3.5 text-body-md text-ink outline-none transition-shadow placeholder:text-muted-soft focus:border-ink focus:shadow-[0_0_0_1px_var(--fh-ink)]';

/** Password box with a show and hide switch. The shared Input has no slot for a trailing button. */
function PasswordField({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-caption text-body">
        Password
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete="current-password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(FIELD, 'pr-12', error ? 'border-error shadow-[0_0_0_1px_var(--fh-error)]' : 'border-border-strong')}
        />
        <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible} className="absolute inset-y-0 right-1 my-auto flex size-10 items-center justify-center rounded-full text-muted hover:bg-surface-soft hover:text-ink">
          {visible ? <EyeSlash className="size-5" /> : <Eye className="size-5" />}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-caption-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const COVERS = [
  { icon: Receipt, title: 'Orders', body: 'Confirm, pack, assign and track every order from one queue.' },
  { icon: Moped, title: 'Delivery partners', body: 'Approve applications, watch the live map and settle payouts.' },
  { icon: Headset, title: 'Customers', body: 'Answer tickets, resolve refunds and manage wallets.' },
];

/** Set NEXT_PUBLIC_DEMO_SIGN_IN=on to open straight into the sample account. The Android build does. */
const DEMO_SIGN_IN = process.env.NEXT_PUBLIC_DEMO_SIGN_IN === 'on';
const DEMO_ENTERED = 'fh-admin-demo-entered';

export function LoginForm() {
  const hydrated = useHydrated();
  const staff = useAdminStaff();
  const signIn = useAdminStore((s) => s.signIn);
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string>();

  useEffect(() => {
    if (hydrated && staff) router.replace('/');
  }, [hydrated, staff, router]);

  // The packaged demo app signs in to the sample account the first time it opens. After a sign-out it stays signed out.
  useEffect(() => {
    if (!DEMO_SIGN_IN || !hydrated || staff || window.localStorage.getItem(DEMO_ENTERED)) return;
    window.localStorage.setItem(DEMO_ENTERED, '1');
    signIn(ADMIN_DEMO_LOGIN.email, ADMIN_DEMO_LOGIN.password);
  }, [hydrated, staff, signIn]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = {
      email: !email.trim() ? 'Enter your work email address.' : validateEmail(email),
      password: !password ? 'Enter your password.' : undefined,
    };
    setErrors(next);
    setFormError(undefined);
    if (next.email || next.password) return;
    const problem = signIn(email, password);
    if (problem) {
      setFormError(problem);
      return;
    }
    toast('Signed in to the FreshlyHub console', { tone: 'success' });
    router.replace('/');
  };

  const fillDemo = () => {
    setEmail(ADMIN_DEMO_LOGIN.email);
    setPassword(ADMIN_DEMO_LOGIN.password);
    setErrors({});
    setFormError(undefined);
  };

  return (
    <div className="grid min-h-dvh bg-canvas lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <main className="flex flex-col px-5 py-8 sm:px-10 lg:px-16">
        <Logo size={28} suffix="Admin" />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="text-display-xl text-ink">Sign in to the console</h1>
          <p className="mt-2 text-body-sm text-muted">Use the email address your FreshlyHub staff account was created with.</p>

          <form onSubmit={submit} noValidate className="mt-8 grid gap-4">
            {formError ? <Notice tone="error">{formError}</Notice> : null}
            <Input
              label="Work email"
              type="email"
              inputMode="email"
              autoComplete="username"
              placeholder="name@freshlyhub.example"
              value={email}
              error={errors.email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
            />
            <PasswordField
              value={password}
              error={errors.password}
              onChange={(value) => {
                setPassword(value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
            />
            <Button type="submit" size="lg" block disabled={!hydrated || !!staff} loading={hydrated && !!staff} className="mt-2">
              Sign in
            </Button>
          </form>

          <div className="mt-8 rounded-md border border-hairline bg-surface-soft p-4">
            <p className="text-title-sm text-ink">Demo account</p>
            <p className="mt-1 text-caption-sm text-muted">This build runs on sample data saved in your browser. Nothing here reaches a live store.</p>
            <dl className="mt-3 grid gap-1.5 text-body-sm">
              <div className="flex flex-wrap justify-between gap-x-4">
                <dt className="text-muted">Email</dt>
                <dd className="break-all text-ink">{ADMIN_DEMO_LOGIN.email}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-4">
                <dt className="text-muted">Password</dt>
                <dd className="text-ink">{ADMIN_DEMO_LOGIN.password}</dd>
              </div>
            </dl>
            <Button variant="secondary" size="sm" className="mt-4" onClick={fillDemo}>
              Use demo login
            </Button>
          </div>
        </div>
        <p className="text-caption-sm text-muted">FreshlyHub operations console, Guwahati</p>
      </main>

      <aside className="hidden border-l border-hairline bg-surface-soft lg:flex lg:flex-col lg:justify-center lg:px-16" aria-label="About the console">
        <LogoMark size={56} />
        <p className="mt-6 max-w-md text-display-xl text-ink">The back office for every order leaving the hub.</p>
        <ul className="mt-10 grid max-w-md gap-6">
          {COVERS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-canvas text-ink">
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block text-title-sm text-ink">{title}</span>
                <span className="mt-0.5 block text-body-sm text-muted">{body}</span>
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
