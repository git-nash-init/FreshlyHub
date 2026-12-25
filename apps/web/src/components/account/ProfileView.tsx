'use client';

import { formatPhone, useAuthStore, validateEmail, type User } from '@freshlyhub/core';
import { Avatar, Button, Card, Input, useToast } from '@freshlyhub/ui-web';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { AccountPage } from './shared';

function validateName(value: string): string | undefined {
  const name = value.trim();
  if (!name) return 'Enter your name so the delivery partner knows who to ask for.';
  if (name.length < 2) return 'Your name needs at least 2 letters.';
  if (!/^[\p{L}][\p{L} .'-]*$/u.test(name)) return 'Use letters, spaces, full stops, hyphens and apostrophes only.';
  return undefined;
}

function ProfileForm({ user }: { user: User }) {
  const toast = useToast();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email ?? '');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [busy, setBusy] = useState(false);
  const changed = name.trim() !== user.name || email.trim() !== (user.email ?? '');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const next = { name: validateName(name), email: validateEmail(email) };
    setErrors(next);
    if (next.name || next.email) return;
    setBusy(true);
    window.setTimeout(() => {
      useAuthStore.getState().updateProfile({ name: name.trim(), email: email.trim() || undefined });
      setBusy(false);
      toast('Profile saved.', { tone: 'success' });
    }, 600);
  };

  return (
    <div className="grid max-w-2xl gap-6">
      <Card className="flex items-center gap-4 p-4">
        <Avatar name={name || user.name || 'FreshlyHub'} color={user.avatarColor} size={56} />
        <p className="text-body-sm text-muted">Your initials show on orders and chats. Delivery partners see your name and a masked phone number.</p>
      </Card>

      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <Input
          label="Full name"
          name="name"
          autoComplete="name"
          value={name}
          maxLength={60}
          error={errors.name}
          onChange={(e) => {
            setName(e.target.value);
            setErrors((x) => ({ ...x, name: undefined }));
          }}
        />
        <Input
          label="Email address (optional)"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          maxLength={120}
          error={errors.email}
          hint="Invoices and refund updates are sent here."
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors((x) => ({ ...x, email: undefined }));
          }}
        />
        <div>
          <Input label="Mobile number" name="phone" value={formatPhone(user.phone)} readOnly disabled />
          <p className="mt-1.5 text-caption-sm text-muted">
            You sign in with this number, so it cannot be edited here. To move your account to a new number,{' '}
            <Link href="/account/support/new" className="font-semibold text-ink underline underline-offset-2">
              raise a support request
            </Link>{' '}
            and we will confirm the new number with an OTP.
          </p>
        </div>
        <div>
          <Button type="submit" size="lg" loading={busy} disabled={!changed}>
            Save changes
          </Button>
          {!changed ? <p className="mt-2 text-caption-sm text-muted">Change your name or email to save.</p> : null}
        </div>
      </form>
    </div>
  );
}

export function ProfileView() {
  const user = useAuthStore((s) => s.user);
  return (
    <AccountPage title="Profile" description="The name and contact details we use for your orders." rows={3} rowClassName="h-16">
      {user ? <ProfileForm user={user} /> : null}
    </AccountPage>
  );
}
