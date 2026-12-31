import { FC } from 'react';
import { LoaderCircleIcon } from 'lucide-react';

import { Button, ButtonProps } from '@/shared/ui/atoms/button';
import { DANGER_BUTTON_CLASS_NAME } from '@/shared/ui/design-system/popup';
import { cn } from '@/shared/utils/cn';

/** Кнопка дії вікна. Поки дія виконується, показує коло завантаження й не змінює ширину. */
export const SubmitButton: FC<ButtonProps & { isLoading?: boolean; danger?: boolean }> = ({
  isLoading = false,
  danger = false,
  disabled,
  className,
  children,
  ...props
}) => (
  <Button
    {...props}
    disabled={disabled || isLoading}
    aria-busy={isLoading || undefined}
    className={cn('relative', danger && DANGER_BUTTON_CLASS_NAME, isLoading && 'disabled:opacity-100', className)}>
    <span className={cn('inline-flex items-center gap-2', isLoading && 'opacity-0')}>{children}</span>
    {isLoading && <LoaderCircleIcon aria-hidden className="absolute size-5 animate-spin" />}
  </Button>
);
