import { getSearchToken, TokenPageProps } from '../../lib/search-token';
import { AuthPage } from '../../ui/auth-card';
import { ConfirmSignUp } from './ui/confirm-sign-up';

export default async function ConfirmSignUpPage({ searchParams }: TokenPageProps) {
  const token = await getSearchToken(searchParams);

  return (
    <AuthPage>
      <ConfirmSignUp token={token} />
    </AuthPage>
  );
}
