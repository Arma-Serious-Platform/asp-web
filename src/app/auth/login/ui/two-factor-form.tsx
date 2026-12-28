'use client';

import { FC, FormEvent, useState } from 'react';

import { cn } from '@/shared/utils/cn';

import { AuthNotice } from '../../lib/request-error';
import { AuthText, AuthTitle } from '../../ui/auth-card';
import { AUTH_LINK_CLASS_NAME, AUTH_TAP_AREA_CLASS_NAME, SubmitButton } from '../../ui/auth-controls';
import { AuthField } from '../../ui/auth-field';
import { NoticeBox } from '../../ui/auth-notice';
import { getTwoFactorNotice, isPermanentBan } from '../lib/login-error';
import { LoginState } from '../state/login.state';

const CODE_LENGTH = 6;

const CODE_CLASS_NAME =
  'h-14.5 text-center indent-[0.32em] text-[1.75rem] font-bold tracking-[0.32em] tabular-nums sm:h-14.5';
const RECOVERY_CODE_CLASS_NAME =
  'h-14.5 text-center indent-[0.16em] text-[1.375rem] font-bold tracking-[0.16em] uppercase sm:h-14.5';

export const TwoFactorForm: FC<{
  state: LoginState;
  onSuccess: () => void | Promise<void>;
  onPermanentBan?: () => void;
  /** Назад до пароля, з поясненням, якщо повернула помилка. */
  onRestart: (notice: AuthNotice | null) => void;
}> = ({ state, onSuccess, onPermanentBan, onRestart }) => {
  const [isRecovery, setIsRecovery] = useState(false);
  const [code, setCode] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<AuthNotice | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const getError = () => {
    if (isRecovery) return recoveryCode.trim() ? undefined : "Обов'язкове поле";
    return code.length === CODE_LENGTH ? undefined : `Введіть ${CODE_LENGTH} цифр`;
  };

  const switchCode = () => {
    setIsRecovery(!isRecovery);
    setError(undefined);
    setNotice(null);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isVerifying) return;

    const codeError = getError();
    setError(codeError);
    if (codeError) return;

    setNotice(null);
    setIsVerifying(true);

    try {
      await state.verifyTwoFactor(isRecovery ? undefined : code, isRecovery ? recoveryCode.trim() : undefined);
      await onSuccess();
    } catch (requestError) {
      if (onPermanentBan && isPermanentBan(requestError)) {
        onPermanentBan();
        return;
      }

      const { notice: codeNotice, isRestart } = getTwoFactorNotice(requestError);

      if (isRestart) onRestart(codeNotice);
      else setNotice(codeNotice);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <>
      <AuthTitle>Двофакторна автентифікація</AuthTitle>
      <AuthText>
        {isRecovery
          ? 'Введіть один із кодів відновлення, які ви зберегли, коли вмикали захист.'
          : 'Введіть 6-значний код із Google Authenticator, Authy або іншого застосунку.'}
      </AuthText>
      {notice && <NoticeBox {...notice} className="mt-4" />}

      <form noValidate className="mt-4.5 grid gap-3.5" onSubmit={onSubmit}>
        {isRecovery ? (
          <AuthField
            key="recovery"
            autoFocus
            label="Код відновлення"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="A1B2-C3D4"
            value={recoveryCode}
            error={error}
            onChange={event => {
              setRecoveryCode(event.target.value.toUpperCase());
              setError(undefined);
            }}
            className={RECOVERY_CODE_CLASS_NAME}
          />
        ) : (
          <AuthField
            key="code"
            autoFocus
            label="Код із застосунку"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            value={code}
            error={error}
            onChange={event => {
              setCode(event.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH));
              setError(undefined);
            }}
            className={CODE_CLASS_NAME}
          />
        )}

        <SubmitButton isLoading={isVerifying}>Підтвердити</SubmitButton>

        <div className="flex justify-between gap-2.5 text-[15px] leading-[1.3]">
          <button type="button" onClick={switchCode} className={cn(AUTH_LINK_CLASS_NAME, AUTH_TAP_AREA_CLASS_NAME)}>
            {isRecovery ? 'Код із застосунку' : 'Код відновлення'}
          </button>
          <button
            type="button"
            onClick={() => onRestart(null)}
            className={cn(AUTH_LINK_CLASS_NAME, AUTH_TAP_AREA_CLASS_NAME)}>
            Назад до входу
          </button>
        </div>
      </form>
    </>
  );
};
