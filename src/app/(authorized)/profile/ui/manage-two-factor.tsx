'use client';

import { observer } from 'mobx-react-lite';
import { ComponentProps, FC, useEffect, useId, useState } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';

import { Button } from '@/shared/ui/atoms/button';
import { Field, FIELD_BOX_CLASS_NAME } from '@/shared/ui/atoms/field';
import { PasswordInput } from '@/shared/ui/atoms/password-input';
import { Segment } from '@/shared/ui/atoms/segment';
import { DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/organisms/dialog';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { cn } from '@/shared/utils/cn';
import { manageTwoFactorState, ManageTwoFactorState } from '../state/manage-two-factor.state';
import { getDisableTwoFactorFieldErrors } from '@/shared/lib/two-factor-payload';
import { SettingsRow, TALL_DIALOG_CLASS_NAME } from './profile-elements';
import { SOFT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';

/** Секрет для ручного введення групами по чотири символи. */
const formatSecret = (secret: string) => secret.match(/.{1,4}/g)?.join(' ') ?? secret;

const copyText = async (text: string, successMessage: string, errorMessage: string) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(successMessage);
  } catch {
    toast.error(errorMessage);
  }
};

/** Поле коду великими цифрами по центру. */
const CodeInput: FC<ComponentProps<'input'> & { label: string; error?: string }> = ({
  label,
  error,
  className,
  ...props
}) => {
  const id = useId();

  return (
    <Field label={label} error={error} id={id}>
      <input
        id={id}
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          FIELD_BOX_CLASS_NAME,
          'block h-13 px-3.5 text-center font-mono text-2xl font-semibold tracking-[0.3em] placeholder:text-zinc-500',
          className,
        )}
        {...props}
      />
    </Field>
  );
};

const ManageTwoFactor: FC<{
  model?: ManageTwoFactorState;
  onStatusChange?: (enabled: boolean) => void;
}> = observer(({ model = manageTwoFactorState, onStatusChange }) => {
  const [enableCode, setEnableCode] = useState('');
  const [enableCodeError, setEnableCodeError] = useState<string | undefined>();
  const [disablePassword, setDisablePassword] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [disableRecoveryCode, setDisableRecoveryCode] = useState('');
  const [useRecoveryForDisable, setUseRecoveryForDisable] = useState(false);
  const [isDisableDialogOpen, setIsDisableDialogOpen] = useState(false);
  const [isRecoveryDialogOpen, setIsRecoveryDialogOpen] = useState(false);
  const [disablePasswordError, setDisablePasswordError] = useState<string | undefined>();
  const [disableCodeError, setDisableCodeError] = useState<string | undefined>();

  useEffect(() => {
    void model.load();
  }, [model]);

  useEffect(() => {
    if (model.recoveryCodes.length > 0) {
      setIsRecoveryDialogOpen(true);
    }
  }, [model.recoveryCodes]);

  const handleStartSetup = async () => {
    try {
      await model.startSetup();
    } catch {
      toast.error('Не вдалося розпочати налаштування 2FA');
    }
  };

  const handleCancelSetup = () => {
    setEnableCode('');
    setEnableCodeError(undefined);
    model.cancelSetup();
  };

  const handleDisableDialogChange = (open: boolean) => {
    setIsDisableDialogOpen(open);
    if (open) return;

    setDisablePassword('');
    setDisableCode('');
    setDisableRecoveryCode('');
    setUseRecoveryForDisable(false);
    setDisablePasswordError(undefined);
    setDisableCodeError(undefined);
  };

  const handleEnable = async () => {
    try {
      await model.enable(enableCode.trim());
      setEnableCode('');
      onStatusChange?.(true);
      toast.success('Двофакторну автентифікацію увімкнено');
    } catch {
      setEnableCodeError('Невірний код. Перевірте застосунок і спробуйте ще раз.');
    }
  };

  const handleDisable = async () => {
    const password = disablePassword.trim();
    const code = useRecoveryForDisable ? undefined : disableCode.trim();
    const recoveryCode = useRecoveryForDisable ? disableRecoveryCode.trim() : undefined;

    if (!password) {
      toast.error('Введіть пароль');
      return;
    }

    if (!recoveryCode && (!code || code.length !== 6)) {
      toast.error(useRecoveryForDisable ? 'Введіть код відновлення' : 'Введіть 6-значний код з застосунку');
      return;
    }

    try {
      setDisablePasswordError(undefined);
      setDisableCodeError(undefined);

      await model.disable({
        password,
        code,
        recoveryCode,
      });
      handleDisableDialogChange(false);
      onStatusChange?.(false);
      toast.success('Двофакторну автентифікацію вимкнено');
    } catch (error) {
      const fieldErrors = getDisableTwoFactorFieldErrors(error);

      if (fieldErrors.password) {
        setDisablePasswordError(fieldErrors.password);
        return;
      }

      if (fieldErrors.code) {
        setDisableCodeError(fieldErrors.code);
        return;
      }

      toast.error('Не вдалося вимкнути 2FA. Перевірте пароль і код.');
    }
  };

  const canDisable =
    disablePassword.trim().length > 0 &&
    (useRecoveryForDisable ? disableRecoveryCode.trim().length > 0 : disableCode.length === 6);

  return (
    <>
      <SettingsRow
        title="Двофакторна автентифікація"
        description={
          model.loader.isLoading ? (
            'Завантаження...'
          ) : model.enabled ? (
            <span className="text-lime-300">Увімкнено</span>
          ) : (
            'Вимкнено. Працює з Google Authenticator, Authy та іншими TOTP-застосунками'
          )
        }>
        {!model.loader.isLoading && (
          <Button
            type="button"
            variant="secondary"
            className={SOFT_BUTTON_CLASS_NAME}
            disabled={model.actionLoader.isLoading}
            aria-label={`${model.enabled ? 'Вимкнути' : 'Увімкнути'} двофакторну автентифікацію`}
            onClick={model.enabled ? () => setIsDisableDialogOpen(true) : handleStartSetup}>
            {model.enabled ? 'Вимкнути' : 'Увімкнути'}
          </Button>
        )}
      </SettingsRow>

      <FormDialog
        open={!model.enabled && Boolean(model.setupData)}
        onOpenChange={open => {
          if (!open) handleCancelSetup();
        }}
        className={cn(TALL_DIALOG_CLASS_NAME, 'max-w-130')}
        title="Увімкнути 2FA"
        submitLabel="Увімкнути"
        disabled={enableCode.length !== 6}
        isLoading={model.actionLoader.isLoading}
        onSubmit={() => void handleEnable()}>
        {model.setupData && (
          <>
            <DialogLead>Відскануйте QR-код у Google Authenticator, Authy або іншому застосунку.</DialogLead>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <Image
                src={model.setupData.qrCodeDataUrl}
                alt="QR-код для застосунку"
                width={176}
                height={176}
                className="size-44 rounded-xl bg-white p-2"
              />
              <div className="min-w-0 flex-1 basis-52">
                <p className="text-zinc-300">Або введіть ключ:</p>
                <code className="mt-1 mb-3 block font-semibold wrap-anywhere">
                  {formatSecret(model.setupData.secret)}
                </code>
                <Button
                  type="button"
                  variant="soft"
                  size="md"
                  onClick={() =>
                    void copyText(model.setupData.secret, 'Ключ скопійовано', 'Не вдалося скопіювати ключ')
                  }>
                  Копіювати
                </Button>
              </div>
            </div>
            <CodeInput
              label="6 цифр із застосунку"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              value={enableCode}
              error={enableCodeError}
              onChange={event => {
                setEnableCode(event.target.value.replace(/\D/g, '').slice(0, 6));
                setEnableCodeError(undefined);
              }}
            />
          </>
        )}
      </FormDialog>

      <FormDialog
        open={model.enabled && isDisableDialogOpen}
        onOpenChange={handleDisableDialogChange}
        title="Вимкнути 2FA?"
        submitLabel="Вимкнути 2FA"
        danger
        disabled={!canDisable}
        isLoading={model.actionLoader.isLoading}
        onSubmit={() => void handleDisable()}>
        <DialogLead>Для входу вистачатиме самого пароля.</DialogLead>
        <PasswordInput
          label="Пароль"
          autoComplete="current-password"
          value={disablePassword}
          error={disablePasswordError}
          onChange={event => {
            setDisablePassword(event.target.value);
            setDisablePasswordError(undefined);
          }}
        />
        <Segment
          label="Чим підтвердити"
          options={[
            { value: 'code', label: 'Код із застосунку' },
            { value: 'recovery', label: 'Код відновлення' },
          ]}
          value={useRecoveryForDisable ? 'recovery' : 'code'}
          onChange={value => {
            setUseRecoveryForDisable(value === 'recovery');
            setDisableCode('');
            setDisableRecoveryCode('');
            setDisableCodeError(undefined);
          }}
        />
        {useRecoveryForDisable ? (
          <CodeInput
            key="recovery"
            label="Код відновлення"
            autoComplete="off"
            placeholder="A1B2-C3D4"
            className="tracking-[0.12em]"
            value={disableRecoveryCode}
            error={disableCodeError}
            onChange={event => {
              setDisableRecoveryCode(event.target.value.toUpperCase());
              setDisableCodeError(undefined);
            }}
          />
        ) : (
          <CodeInput
            key="code"
            label="Код із застосунку"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            value={disableCode}
            error={disableCodeError}
            onChange={event => {
              setDisableCode(event.target.value.replace(/\D/g, '').slice(0, 6));
              setDisableCodeError(undefined);
            }}
          />
        )}
      </FormDialog>

      <Dialog open={isRecoveryDialogOpen}>
        {/* Коди показують один раз: випадковий клік повз вікно чи Escape його не закриє. */}
        <DialogContent aria-describedby={undefined} showCloseButton={false} className="max-w-115">
          <DialogHeader>
            <DialogTitle>Збережіть коди відновлення</DialogTitle>
          </DialogHeader>
          <DialogLead>
            Вони знадобляться, якщо ви втратите доступ до застосунку. Кожен код спрацює лише один раз.
          </DialogLead>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-[14px] bg-black/35 px-4 py-3.5 text-center font-mono text-[1.0625rem] font-semibold">
            {model.recoveryCodes.map(code => (
              <li key={code} className="wrap-anywhere">
                {code}
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button
              type="button"
              variant="soft"
              onClick={() =>
                void copyText(model.recoveryCodes.join('\n'), 'Усі коди скопійовано', 'Не вдалося скопіювати коди')
              }>
              Копіювати всі
            </Button>
            <Button
              type="button"
              onClick={() => {
                setIsRecoveryDialogOpen(false);
                model.clearRecoveryCodes();
              }}>
              Коди збережено
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
});

export { ManageTwoFactor };
