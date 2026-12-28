'use client';

import { CheckIcon, TriangleAlertIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC, ReactNode, useEffect } from 'react';

import { ROUTES } from '@/shared/config/routes';
import { Button } from '@/shared/ui/atoms/button';

import { AuthSplitCard, AuthSplitContent, AuthText, AuthTitle } from '../../../ui/auth-card';
import { AUTH_BUTTON_CLASS_NAME, AuthActions, AuthButtonLink } from '../../../ui/auth-controls';
import { AuthLoading } from '../../../ui/auth-loading';
import { ResultIcon } from '../../../ui/auth-notice';
import { LetterSent } from '../../../ui/letter-sent';
import { StartSteps } from '../../../ui/start-steps';
import { CONFIRM_SIGN_UP_MESSAGES, confirmSignUpState, ConfirmSignUpState } from '../state/confirm-sign-up.state';

const Result: FC<{ isSuccess?: boolean; title: string; text: string; actions: ReactNode }> = ({
  isSuccess,
  title,
  text,
  actions,
}) => (
  <div role={isSuccess ? 'status' : 'alert'}>
    <ResultIcon tone={isSuccess ? 'success' : 'warning'}>
      {isSuccess ? <CheckIcon /> : <TriangleAlertIcon />}
    </ResultIcon>
    <AuthTitle>{title}</AuthTitle>
    <AuthText>{text}</AuthText>
    <AuthActions>{actions}</AuthActions>
  </div>
);

const LoginAction = () => <AuthButtonLink href={ROUTES.auth.login}>Увійти</AuthButtonLink>;

const Failure: FC<{ state: ConfirmSignUpState; onRetry: () => void }> = observer(({ state, onRetry }) => {
  switch (state.errorMessage) {
    case CONFIRM_SIGN_UP_MESSAGES.expiredTokenNewSent:
      return (
        <LetterSent
          title="Ми надіслали нове посилання"
          text="Термін дії попереднього минув. Перевірте пошту ще раз."
          timeNote="Нове посилання діє 10 хвилин."
        />
      );
    case CONFIRM_SIGN_UP_MESSAGES.invalidToken:
      return (
        <Result
          title="Посилання недійсне"
          text="Увійдіть на сайт. Якщо акаунт ще не підтверджено, ми надішлемо новий лист."
          actions={<LoginAction />}
        />
      );
    default:
      return (
        <Result
          title="Не вдалося підтвердити акаунт"
          text="Перевірте з'єднання та спробуйте ще раз."
          actions={
            <>
              <Button size="md" className={AUTH_BUTTON_CLASS_NAME} onClick={onRetry}>
                Спробувати ще раз
              </Button>
              <AuthButtonLink isSecondary href={ROUTES.auth.login}>
                До входу
              </AuthButtonLink>
            </>
          }
        />
      );
  }
});

export const ConfirmSignUp: FC<{ token?: string; state?: ConfirmSignUpState }> = observer(
  ({ token, state = confirmSignUpState }) => {
    const confirm = () => {
      if (token) void state.confirmSignUp(token);
      else state.setFailure(CONFIRM_SIGN_UP_MESSAGES.invalidToken);
    };

    useEffect(confirm, [token, state]);

    if (state.loader.isLoading || state.isSuccess === undefined) {
      return <AuthLoading label="Підтверджуємо email…" />;
    }

    const isAlreadyConfirmed = state.errorMessage === CONFIRM_SIGN_UP_MESSAGES.alreadyConfirmed;

    if (state.isSuccess || isAlreadyConfirmed) {
      return (
        <AuthSplitCard>
          <StartSteps current={3} />
          <AuthSplitContent>
            <Result
              isSuccess
              title={isAlreadyConfirmed ? 'Акаунт уже підтверджено' : 'Акаунт підтверджено'}
              text={isAlreadyConfirmed ? 'Можете входити на сайт.' : 'Тепер увійдіть і підключіть Steam у профілі.'}
              actions={<LoginAction />}
            />
          </AuthSplitContent>
        </AuthSplitCard>
      );
    }

    return (
      <AuthSplitCard>
        <StartSteps current={2} />
        <AuthSplitContent>
          <Failure state={state} onRetry={confirm} />
        </AuthSplitContent>
      </AuthSplitCard>
    );
  },
);
