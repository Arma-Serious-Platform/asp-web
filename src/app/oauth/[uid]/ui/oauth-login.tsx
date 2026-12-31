'use client';

import { CircleUserIcon, LockIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC } from 'react';

import { LoginFlow } from '@/app/auth/login/ui/login-flow';
import { AuthSplitCard, AuthSplitContent } from '@/app/auth/ui/auth-card';
import { AUTH_LINK_CLASS_NAME, AUTH_TAP_AREA_CLASS_NAME, AuthLink } from '@/app/auth/ui/auth-controls';
import { ROUTES } from '@/shared/config/routes';
import type { SsoClient } from '@/shared/sdk/sso/sso.api';
import { cn } from '@/shared/utils/cn';

import { OauthState } from '../state/oauth.state';
import { OauthAppPanel, OauthPanelNote } from './oauth-shell';

const LoginPanel: FC<{ client: SsoClient; switchingFrom?: string }> = ({ client, switchingFrom }) => (
  <OauthAppPanel
    client={client}
    title={switchingFrom ? 'Увійдіть іншим акаунтом' : 'Увійдіть через VTG'}
    text={
      <>
        щоб продовжити в <b className="font-semibold text-white">{client.name}</b>
        {client.domain && (
          <>
            <br />
            {client.domain}
          </>
        )}
      </>
    }>
    {switchingFrom ? (
      <OauthPanelNote icon={<CircleUserIcon aria-hidden />}>
        Поки ви не ввійдете, ви лишаєтеся в акаунті <b>{switchingFrom}</b>. Після входу іншим акаунтом сеанс{' '}
        {switchingFrom} у цьому браузері завершиться.
      </OauthPanelNote>
    ) : (
      <OauthPanelNote icon={<LockIcon aria-hidden />}>
        Ви вводите пароль на <b>{typeof window === 'undefined' ? 'VTG' : window.location.host}</b>. {client.name} не
        побачить ваш пароль.
      </OauthPanelNote>
    )}
  </OauthAppPanel>
);

/** Screens 1 and 2: the regular VTG login, framed by the app asking for it. */
export const OauthLogin: FC<{ model: OauthState; client: SsoClient }> = observer(({ model, client }) => {
  const switchingFrom = model.isSwitchingAccount ? model.interaction?.user?.nickname : undefined;

  return (
    <AuthSplitCard>
      {model.login.step === 'twoFactor' ? (
        <OauthAppPanel
          client={client}
          isHeading={false}
          title={`Вхід у ${client.name} через VTG`}
          text={client.domain}
        />
      ) : (
        <LoginPanel client={client} switchingFrom={switchingFrom} />
      )}

      <AuthSplitContent>
        <LoginFlow
          isLinkInNewTab
          state={model.login}
          onSuccess={model.refresh}
          onPermanentBan={model.showBlocked}
          footer={
            <p className="mt-3.5 text-[15px] leading-[1.3]">
              {switchingFrom ? (
                <button
                  type="button"
                  onClick={model.cancelSwitch}
                  className={cn(AUTH_LINK_CLASS_NAME, AUTH_TAP_AREA_CLASS_NAME, 'text-left wrap-anywhere')}>
                  Назад до {switchingFrom}
                </button>
              ) : (
                <>
                  Немає акаунта?{' '}
                  <AuthLink href={ROUTES.auth.signup} target="_blank" className={AUTH_TAP_AREA_CLASS_NAME}>
                    Зареєструватися
                  </AuthLink>
                </>
              )}
            </p>
          }
        />
      </AuthSplitContent>
    </AuthSplitCard>
  );
});
