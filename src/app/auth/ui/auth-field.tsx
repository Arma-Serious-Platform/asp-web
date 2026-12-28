'use client';

import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { ComponentProps, FC, ReactNode, useId, useState } from 'react';

import { FIELD_CLASS_NAME, FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

type AuthFieldProps = Omit<ComponentProps<'input'>, 'id'> & {
  label: string;
  error?: string;
  hint?: string;
  /** Посилання праворуч від підпису. У розмітці стоїть після поля, щоб Tab вів одразу до наступного поля. */
  action?: ReactNode;
  /** Кнопка всередині поля, праворуч. */
  button?: ReactNode;
};

export const AuthField: FC<AuthFieldProps> = ({ label, error, hint, action, button, className, ...props }) => {
  const id = useId();
  const descriptionId = `${id}-description`;

  return (
    <div className="relative grid min-w-0 gap-1.5">
      <label htmlFor={id} className="justify-self-start text-[15px] leading-[1.3] font-semibold">
        {label}
      </label>

      <div className="relative">
        <input
          {...props}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? descriptionId : undefined}
          className={cn(
            FIELD_CLASS_NAME,
            'sm:h-11',
            error && 'inset-ring-[1.5px] inset-ring-red-400 focus-visible:ring-red-400',
            className,
          )}
        />
        {button}
      </div>

      {(error || hint) && (
        <div id={descriptionId} className="leading-[1.35]">
          {error && (
            <p role="alert" className="text-[14.5px] font-semibold text-red-300">
              {error}
            </p>
          )}
          {hint && <p className="text-sm leading-[1.35] text-zinc-400">{hint}</p>}
        </div>
      )}

      {action && <div className="absolute top-0 right-0 text-[15px] leading-[1.3]">{action}</div>}
    </div>
  );
};

export const PasswordField: FC<Omit<AuthFieldProps, 'type' | 'button'>> = ({ className, ...props }) => {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOffIcon : EyeIcon;
  const buttonLabel = isVisible ? 'Сховати пароль' : 'Показати пароль';

  return (
    <AuthField
      {...props}
      type={isVisible ? 'text' : 'password'}
      autoCapitalize="none"
      spellCheck={false}
      className={cn('pr-12', className)}
      button={
        <button
          type="button"
          title={buttonLabel}
          aria-label={buttonLabel}
          onClick={() => setIsVisible(!isVisible)}
          className={cn(
            'absolute top-0 right-0 grid h-11 w-11.5 cursor-pointer place-items-center rounded-lg text-zinc-300 hover:text-white',
            FOCUS_RING_CLASS_NAME,
          )}>
          <Icon aria-hidden className="size-5" />
        </button>
      }
    />
  );
};
