import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginView } from '@/components/shop/views/LoginView';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to FreshlyHub with your mobile number.',
};

export default function LoginPage() {
  // LoginView reads ?next= from the URL, which needs a Suspense boundary.
  return (
    <Suspense fallback={<div className="mx-auto min-h-[420px] w-full max-w-[480px] px-4 py-8" aria-busy="true" />}>
      <LoginView />
    </Suspense>
  );
}
