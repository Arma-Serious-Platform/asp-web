import type { Metadata } from 'next';

import { AuthPage } from '../ui/auth-card';
import { SignUpForm } from './ui/sign-up';

export const metadata: Metadata = {
  alternates: { canonical: '/auth/sign-up' },
};

export default function SignUpPage() {
  return (
    <AuthPage>
      <SignUpForm />
    </AuthPage>
  );
}
