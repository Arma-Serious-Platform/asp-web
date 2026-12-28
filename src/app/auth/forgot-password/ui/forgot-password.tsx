'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { observer } from 'mobx-react-lite';
import { FC, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { ROUTES } from '@/shared/config/routes';
import { ForgotPasswordDto } from '@/shared/sdk/types';

import { registerField } from '../../lib/register-field';
import { AuthNotice, getFailureNotice } from '../../lib/request-error';
import { AuthCard, AuthText, AuthTitle } from '../../ui/auth-card';
import { AUTH_TAP_AREA_CLASS_NAME, AuthLink, SubmitButton } from '../../ui/auth-controls';
import { AuthField } from '../../ui/auth-field';
import { NoticeBox } from '../../ui/auth-notice';
import { LetterEmail, LetterSent } from '../../ui/letter-sent';
import { forgotPasswordState, ForgotPasswordState } from '../state/forgot-password.state';

const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Обов'язкове поле").email('Неправильний формат email'),
});

export const ForgotPasswordForm: FC<{ state?: ForgotPasswordState }> = observer(({ state = forgotPasswordState }) => {
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const form = useForm<ForgotPasswordDto>({
    defaultValues: { email: '' },
    resolver: zodResolver(forgotPasswordSchema),
  });
  const { errors, isSubmitting } = form.formState;

  useEffect(() => () => state.reset(), [state]);

  const onSubmit = async (data: ForgotPasswordDto) => {
    setNotice(null);

    try {
      await state.forgotPassword(data);
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        form.setError('email', { message: 'Акаунта з таким email немає' }, { shouldFocus: true });
      } else {
        setNotice(getFailureNotice(error, { title: 'Не вдалося надіслати лист', wait: 'годину' }));
      }
    }
  };

  if (state.isSended || state.isAlreadySended) {
    const email = form.getValues('email');

    return (
      <AuthCard>
        {state.isAlreadySended ? (
          <LetterSent
            title="Лист уже у вас на пошті"
            text={
              <>
                Ми нещодавно надіслали його на <LetterEmail email={email} />. Скористайтеся посиланням із нього.
              </>
            }
            timeNote="Новий лист можна замовити через 10 хвилин після попереднього."
            email={email}
          />
        ) : (
          <LetterSent
            title="Перевірте пошту"
            text={
              <>
                Ми надіслали посилання для нового пароля на <LetterEmail email={email} />
              </>
            }
            timeNote="Посилання діє 10 хвилин."
            email={email}
          />
        )}
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <AuthTitle>Відновити пароль</AuthTitle>
      <AuthText>Вкажіть email, з яким реєструвалися. Надішлемо посилання для нового пароля.</AuthText>
      {notice && <NoticeBox {...notice} className="mt-4" />}

      <form noValidate className="mt-4.5 grid gap-3.5" onSubmit={form.handleSubmit(onSubmit)}>
        <AuthField
          autoFocus
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...registerField(form, 'email')}
        />
        <SubmitButton isLoading={isSubmitting}>Надіслати лист</SubmitButton>
        <p className="text-[15px] leading-[1.3]">
          <AuthLink href={ROUTES.auth.login} className={AUTH_TAP_AREA_CLASS_NAME}>
            Назад до входу
          </AuthLink>
        </p>
      </form>
    </AuthCard>
  );
});
