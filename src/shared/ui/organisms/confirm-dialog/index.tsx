'use client';

import { FC, PropsWithChildren, ReactNode } from 'react';

import { Button } from '@/shared/ui/atoms/button';
import { SubmitButton } from '@/shared/ui/atoms/submit-button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/organisms/dialog';
import { cn } from '@/shared/utils/cn';

type ConfirmDialogProps = PropsWithChildren<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  /** Червона кнопка: дія незворотна або небезпечна. */
  danger?: boolean;
  isLoading?: boolean;
  /** Дія ще неможлива, наприклад не обрано гравця. */
  disabled?: boolean;
  className?: string;
}>;

/** Невелике вікно «Ви певні?»: пояснення, «Скасувати» і кнопка дії. */
export const ConfirmDialog: FC<ConfirmDialogProps> = ({
  open,
  onOpenChange,
  title,
  confirmLabel,
  onConfirm,
  danger,
  isLoading,
  disabled,
  className,
  children,
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent aria-describedby={undefined} className={cn('max-w-115', className)}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      {children}
      <DialogFooter>
        <Button variant="soft" onClick={() => onOpenChange(false)}>
          Скасувати
        </Button>
        <SubmitButton danger={danger} isLoading={isLoading} disabled={disabled} onClick={onConfirm}>
          {confirmLabel}
        </SubmitButton>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

/** Пояснення у вікні. */
export const DialogLead: FC<PropsWithChildren<{ className?: string }>> = ({ className, children }) => (
  <p className={cn('text-[1.0625rem] leading-snug text-zinc-300 wrap-anywhere', className)}>{children}</p>
);

/** Уточнення дрібнішим текстом. */
export const DialogNote: FC<PropsWithChildren<{ className?: string }>> = ({ className, children }) => (
  <p className={cn('text-[0.9375rem] leading-snug text-zinc-400 wrap-anywhere', className)}>{children}</p>
);
