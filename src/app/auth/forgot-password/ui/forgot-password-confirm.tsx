'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { TriangleAlertIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { useRouter } from 'next/navigation';
import { FC, useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { z } from 'zod';

import { ROUTES } from '@/shared/config/routes';
import { passwordSchema } from '@/shared/lib/password-schema';

import { registerField } from '../../lib/register-field';
import { AuthNotice, getApiMessage, getFailureNotice } from '../../lib/request-error';
import { AuthCard, AuthText, AuthTitle } from '../../ui/auth-card';
import { AuthActions, AuthButtonLink, SubmitButton } from '../../ui/auth-controls';
import { PasswordField } from '../../ui/auth-field';
import { NoticeBox, ResultIcon } from '../../ui/auth-notice';
import { PasswordRequirements } from '../../ui/password-requirements';
import { forgotPasswordConfirmState, ForgotPasswordConfirmState } from '../state/forgot-password-confirm.state';

const forgotPasswordConfirmSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Обов'язкове поле"),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Паролі не співпадають',
    path: ['confirmPassword'],
  });

type NewPasswordValues = z.infer<typeof forgotPasswordConfirmSchema>;

const EXPIRED_LINK_MESSAGES = ['Token is invalid', 'Reset password token expired'];

const ExpiredLink = () => (
  <AuthCard>
    <div role="alert">
      <ResultIcon tone="warning">
        <TriangleAlertIcon />
      </ResultIcon>
      <AuthTitle>Посилання вже не діє</AuthTitle>
      <AuthText>Воно працює 10 хвилин і лише один раз. Замовте новий лист.</AuthText>
      <AuthActions>
        <AuthButtonLink href={ROUTES.auth.forgotPassword}>Надіслати новий лист</AuthButtonLink>
        <AuthButtonLink isSecondary href={ROUTES.auth.login}>
          До входу
        </AuthButtonLink>
      </AuthActions>
    </div>
  </AuthCard>
);

export const ForgotPasswordConfirmForm: FC<{ token: string; state?: ForgotPasswordConfirmState }> = observer(
  ({ token, state = forgotPasswordConfirmState }) => {
    const router = useRouter();
    const [notice, setNotice] = useState<AuthNotice | null>(null);
    const form = useForm<NewPasswordValues>({
      defaultValues: { password: '', confirmPassword: '' },
      resolver: zodResolver(forgotPasswordConfirmSchema),
    });
    const { errors, isSubmitting } = form.formState;
    const password = useWatch({ control: form.control, name: 'password' });

    useEffect(() => () => state.reset(), [state]);

    const onSubmit = async ({ password }: NewPasswordValues) => {
      setNotice(null);

      try {
        await state.forgotPassword({ token, newPassword: password });

        router.push(ROUTES.auth.login);
        toast.success('Пароль успішно змінено', { position: 'bottom-center' });
      } catch (error) {
        if (EXPIRED_LINK_MESSAGES.includes(getApiMessage(error) ?? '')) state.setExpired(true);
        else setNotice(getFailureNotice(error, { title: 'Не вдалося змінити пароль', wait: '15 хвилин' }));
      }
    };

    if (state.isExpired) return <ExpiredLink />;

    return (
      <AuthCard>
        <AuthTitle>Новий пароль</AuthTitle>
        <AuthText>Після зміни увійдіть з новим паролем.</AuthText>
        {notice && <NoticeBox {...notice} className="mt-4" />}

        <form noValidate className="mt-4.5 grid gap-3.5" onSubmit={form.handleSubmit(onSubmit)}>
          <PasswordField
            autoFocus
            label="Новий пароль"
            autoComplete="new-password"
            error={errors.password?.message}
            {...registerField(form, 'password', 'confirmPassword')}
          />
          <PasswordRequirements password={password} />
          <PasswordField
            label="Повторіть пароль"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...registerField(form, 'confirmPassword')}
          />
          <SubmitButton isLoading={isSubmitting}>Змінити пароль</SubmitButton>
        </form>
      </AuthCard>
    );
  },
);
