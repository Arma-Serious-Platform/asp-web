import { getSearchToken, TokenPageProps } from '../lib/search-token';
import { AuthPage } from '../ui/auth-card';
import { ForgotPasswordForm } from './ui/forgot-password';
import { ForgotPasswordConfirmForm } from './ui/forgot-password-confirm';

export default async function ForgotPasswordPage({ searchParams }: TokenPageProps) {
  const token = await getSearchToken(searchParams);

  return <AuthPage>{token ? <ForgotPasswordConfirmForm token={token} /> : <ForgotPasswordForm />}</AuthPage>;
}
