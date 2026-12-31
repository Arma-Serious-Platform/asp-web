'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { observer } from 'mobx-react-lite';
import { FC, ReactNode, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { ROUTES } from '@/shared/config/routes';

import { registerField } from '../../lib/register-field';
import { AuthNotice } from '../../lib/request-error';
import { AuthLink, SubmitButton } from '../../ui/auth-controls';
import { AuthField, PasswordField } from '../../ui/auth-field';
import { NoticeBox } from '../../ui/auth-notice';
import { getLoginNotice, isPermanentBan } from '../lib/login-error';
import { LoginState } from '../state/login.state';
import { TwoFactorForm } from './two-factor-form';

const credentialsSchema = z.object({
  login: z.string().trim().min(1, "Обов'язкове поле"),
  password: z.string().min(1, "Обов'язкове поле"),
});

type Credentials = z.infer<typeof credentialsSchema>;

type LoginFlowProps = {
  state: LoginState;
  onSuccess: () => void | Promise<void>;
  /** Без нього про бан назавжди каже повідомлення над формою. */
  onPermanentBan?: () => void;
  /** «Забули пароль?» у новій вкладці, щоб не загубити запит додатка. */
  isLinkInNewTab?: boolean;
  /** Над формою і під нею, лише на кроці з паролем. */
  header?: ReactNode;
  footer?: ReactNode;
};

const CredentialsForm: FC<
  LoginFlowProps & { notice: AuthNotice | null; onNotice: (notice: AuthNotice | null) => void }
> = ({ state, onSuccess, onPermanentBan, isLinkInNewTab, header, footer, notice, onNotice }) => {
  const form = useForm<Credentials>({
    defaultValues: { login: '', password: '' },
    resolver: zodResolver(credentialsSchema),
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = async ({ login, password }: Credentials) => {
    onNotice(null);

    try {
      const user = await state.login({ email: login, password });
      if (user) await onSuccess();
    } catch (error) {
      if (onPermanentBan && isPermanentBan(error)) {
        onPermanentBan();
        return;
      }

      const loginNotice = getLoginNotice(error);

      if (loginNotice) {
        onNotice(loginNotice);
      } else {
        form.setError('password', { message: 'Неправильний нікнейм, email або пароль' }, { shouldFocus: true });
      }
    }
  };

  return (
    <>
      {header}
      {notice && <NoticeBox {...notice} className="mb-4" />}

      <form noValidate className="grid gap-3.5" onSubmit={form.handleSubmit(onSubmit)}>
        <AuthField
          autoFocus
          label="Нікнейм або email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          error={errors.login?.message}
          {...registerField(form, 'login')}
        />
        <PasswordField
          label="Пароль"
          autoComplete="current-password"
          error={errors.password?.message}
          action={
            <AuthLink
              href={ROUTES.auth.forgotPassword}
              target={isLinkInNewTab ? '_blank' : undefined}
              className="max-sm:-my-2.5 max-sm:block max-sm:py-2.5">
              Забули пароль?
            </AuthLink>
          }
          {...registerField(form, 'password')}
        />
        <SubmitButton isLoading={isSubmitting}>Увійти</SubmitButton>
      </form>

      {footer}
    </>
  );
};

/** Вхід: пароль, а за потреби код. Спільний для сторінки входу і доступу для додатків. */
export const LoginFlow: FC<LoginFlowProps> = observer(props => {
  const { state, onSuccess, onPermanentBan } = props;
  const [notice, setNotice] = useState<AuthNotice | null>(null);

  if (state.step === 'twoFactor') {
    return (
      <TwoFactorForm
        state={state}
        onSuccess={onSuccess}
        onPermanentBan={onPermanentBan}
        onRestart={restartNotice => {
          setNotice(restartNotice);
          state.reset();
        }}
      />
    );
  }

  return <CredentialsForm {...props} notice={notice} onNotice={setNotice} />;
});
