'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { observer } from 'mobx-react-lite';
import { FC, useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { ROUTES } from '@/shared/config/routes';
import { nicknameSchema } from '@/shared/lib/nickname-schema';
import { passwordSchema } from '@/shared/lib/password-schema';

import { registerField } from '../../lib/register-field';
import { AuthNotice, getApiMessage, getFailureNotice } from '../../lib/request-error';
import { AuthSplitCard, AuthSplitContent } from '../../ui/auth-card';
import { AuthLink, AuthTabs, SubmitButton } from '../../ui/auth-controls';
import { AuthField, PasswordField } from '../../ui/auth-field';
import { NoticeBox } from '../../ui/auth-notice';
import { LetterEmail, LetterSent } from '../../ui/letter-sent';
import { PasswordRequirements } from '../../ui/password-requirements';
import { StartSteps } from '../../ui/start-steps';
import { signUpState, SignUpState } from '../state/sign-up.state';

const signUpSchema = z
  .object({
    nickname: nicknameSchema,
    email: z.string().min(1, "Обов'язкове поле").email('Неправильний формат email'),
    password: passwordSchema,
    rePassword: z.string().min(1, "Обов'язкове поле"),
  })
  .refine(data => data.password === data.rePassword, {
    message: 'Паролі не співпадають',
    path: ['rePassword'],
  });

type SignUpValues = z.infer<typeof signUpSchema>;

/** API не каже, що саме зайняте: нікнейм чи email. */
const USER_EXISTS_NOTICE: AuthNotice = {
  title: 'Такий нікнейм або email уже зайнятий',
  text: (
    <>
      Якщо це ваш акаунт, <AuthLink href={ROUTES.auth.login}>увійдіть</AuthLink> або{' '}
      <AuthLink href={ROUTES.auth.forgotPassword}>відновіть пароль</AuthLink>.
    </>
  ),
};

const Fields: FC<{ state: SignUpState }> = ({ state }) => {
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const form = useForm<SignUpValues>({
    defaultValues: { nickname: '', email: '', password: '', rePassword: '' },
    resolver: zodResolver(signUpSchema),
  });
  const { errors, isSubmitting } = form.formState;
  const password = useWatch({ control: form.control, name: 'password' });

  const onSubmit = async ({ nickname, email, password }: SignUpValues) => {
    setNotice(null);

    try {
      await state.signUp({ nickname, email, password });
      state.setSuccessEmail(email);
    } catch (error) {
      setNotice(
        getApiMessage(error) === 'User already exists'
          ? USER_EXISTS_NOTICE
          : getFailureNotice(error, { title: 'Не вдалося зареєструватися', wait: 'годину' }),
      );
    }
  };

  return (
    <>
      <AuthTabs current="signup" />
      <h1 className="sr-only">Реєстрація</h1>
      {notice && <NoticeBox {...notice} className="mb-4" />}

      <form noValidate className="grid gap-3.5" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid items-start gap-3.5 min-[560px]:grid-cols-2">
          <AuthField
            autoFocus
            label="Позивний"
            hint="Такий самий нікнейм має бути у грі"
            autoComplete="nickname"
            spellCheck={false}
            error={errors.nickname?.message}
            {...registerField(form, 'nickname')}
          />
          <AuthField
            label="Email"
            hint="Надішлемо лист для підтвердження"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...registerField(form, 'email')}
          />
        </div>
        <div className="grid items-start gap-3.5 min-[560px]:grid-cols-2">
          <PasswordField
            label="Пароль"
            autoComplete="new-password"
            error={errors.password?.message}
            {...registerField(form, 'password', 'rePassword')}
          />
          <PasswordField
            label="Повторіть пароль"
            autoComplete="new-password"
            error={errors.rePassword?.message}
            {...registerField(form, 'rePassword')}
          />
        </div>
        <PasswordRequirements password={password} />
        <SubmitButton isLoading={isSubmitting}>Зареєструватися</SubmitButton>
      </form>
    </>
  );
};

export const SignUpForm: FC<{ state?: SignUpState }> = observer(({ state = signUpState }) => {
  const { successEmail } = state;

  useEffect(() => () => state.reset(), [state]);

  return (
    <AuthSplitCard>
      <StartSteps current={successEmail ? 2 : 1} />
      <AuthSplitContent>
        {successEmail ? (
          <LetterSent
            title="Перевірте пошту"
            text={
              <>
                Ми надіслали лист для підтвердження на <LetterEmail email={successEmail} />
              </>
            }
            timeNote="Посилання діє 10 хвилин. Не встигли? Увійдіть на сайт, і ми надішлемо нове."
            email={successEmail}
          />
        ) : (
          <Fields state={state} />
        )}
      </AuthSplitContent>
    </AuthSplitCard>
  );
});
