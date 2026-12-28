'use client';

import { ComponentProps, forwardRef, useId, useState } from 'react';
import { EyeIcon, EyeOffIcon } from 'lucide-react';

import { Field, FIELD_ROW_CLASS_NAME } from '@/shared/ui/atoms/field';
import { cn } from '@/shared/utils/cn';

type PasswordInputProps = Omit<ComponentProps<'input'>, 'type' | 'ref'> & { label: string; error?: string };

/** Поле пароля з кнопкою, що показує введене. */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ label, error, id, className, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const [isVisible, setIsVisible] = useState(false);

    return (
      <Field label={label} error={error} id={inputId}>
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={isVisible ? 'text' : 'password'}
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-error` : undefined}
            className={cn(FIELD_ROW_CLASS_NAME, 'block pr-12', className)}
            {...props}
          />
          <button
            type="button"
            aria-label={isVisible ? 'Сховати пароль' : 'Показати пароль'}
            className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-lg text-zinc-300 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-inset"
            onClick={() => setIsVisible(!isVisible)}>
            {isVisible ? <EyeOffIcon aria-hidden className="size-5" /> : <EyeIcon aria-hidden className="size-5" />}
          </button>
        </div>
      </Field>
    );
  },
);
PasswordInput.displayName = 'PasswordInput';
