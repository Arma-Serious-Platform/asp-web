'use client';

import { useRouter } from 'next/navigation';
import { FC } from 'react';

import { ROUTES } from '@/shared/config/routes';

import { AuthCard } from '../../ui/auth-card';
import { AuthTabs } from '../../ui/auth-controls';
import { loginState, LoginState } from '../state/login.state';
import { LoginFlow } from './login-flow';

export const LoginForm: FC<{ state?: LoginState }> = ({ state = loginState }) => {
  const router = useRouter();

  const openProfile = () => {
    router.refresh();
    router.push(`${ROUTES.user.profile}?tab=profile`);
  };

  return (
    <AuthCard>
      <LoginFlow
        state={state}
        onSuccess={openProfile}
        header={
          <>
            <AuthTabs current="login" />
            <h1 className="sr-only">Вхід</h1>
          </>
        }
      />
    </AuthCard>
  );
};
