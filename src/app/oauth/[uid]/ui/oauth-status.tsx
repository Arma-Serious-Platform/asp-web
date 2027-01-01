import { BanIcon, TriangleAlertIcon } from 'lucide-react';
import { FC } from 'react';

import { AuthCard, AuthText, AuthTitle } from '@/app/auth/ui/auth-card';
import { AUTH_BUTTON_CLASS_NAME, AuthActions } from '@/app/auth/ui/auth-controls';
import { ResultIcon } from '@/app/auth/ui/auth-notice';
import { ROUTES } from '@/shared/config/routes';
import { Button } from '@/shared/ui/atoms/button';

/** Screen 5: a permanently banned account counts as deleted. */
export const OauthBlocked: FC<{ appName?: string; disabled: boolean; onReturn: () => void }> = ({
  appName,
  disabled,
  onReturn,
}) => (
  <AuthCard>
    <ResultIcon tone="danger">
      <BanIcon />
    </ResultIcon>
    <AuthTitle>Вхід неможливий</AuthTitle>
    <AuthText>
      Цей акаунт заблоковано назавжди, і він вважається видаленим. Вхід на VTG і в підключені додатки недоступний.
    </AuthText>
    {appName && (
      <>
        <p className="mt-3 text-[15px] leading-[1.4] wrap-anywhere text-zinc-300">
          {appName} не отримає жодних даних про акаунт.
        </p>
        <AuthActions>
          <Button
            size="md"
            variant="soft"
            className={`${AUTH_BUTTON_CLASS_NAME} h-auto min-h-11.5 py-2 whitespace-normal sm:h-auto`}
            disabled={disabled}
            onClick={onReturn}>
            Повернутися до {appName}
          </Button>
        </AuthActions>
      </>
    )}
  </AuthCard>
);

/** Screen 6: the login request is unknown or has expired. */
export const OauthError: FC<{ code: string }> = ({ code }) => (
  <AuthCard>
    <ResultIcon tone="warning">
      <TriangleAlertIcon />
    </ResultIcon>
    <AuthTitle>Не вдалося обробити запит на вхід</AuthTitle>
    <AuthText>
      Посилання для входу недійсне або застаріло. Поверніться на сайт, з якого прийшли, і спробуйте ще раз.
    </AuthText>
    <p className="mt-3 text-[15px] leading-[1.4] text-zinc-300">
      Якщо помилка повторюється, повідомте адміністрацію цього сайту.
    </p>
    <p className="mt-4 rounded-lg bg-black/35 px-3.5 py-2.5 text-[15px] wrap-anywhere text-zinc-300">
      Код помилки: {code}
    </p>
    <AuthActions>
      <Button asChild size="md" className={AUTH_BUTTON_CLASS_NAME}>
        <a href={ROUTES.home}>На головну VTG</a>
      </Button>
    </AuthActions>
  </AuthCard>
);
