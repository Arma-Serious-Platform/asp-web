'use client';

import { FC, PropsWithChildren, ReactNode } from 'react';

import { Button } from '@/shared/ui/atoms/button';
import { SubmitButton } from '@/shared/ui/atoms/submit-button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/organisms/dialog';
import { cn } from '@/shared/utils/cn';

type FormDialogProps = PropsWithChildren<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  submitLabel: string;
  onSubmit: () => void;
  danger?: boolean;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
}>;

/** Невелике вікно з кількома полями: «Скасувати» і кнопка дії, Enter надсилає форму. */
export const FormDialog: FC<FormDialogProps> = ({
  open,
  onOpenChange,
  title,
  submitLabel,
  onSubmit,
  danger,
  isLoading,
  disabled,
  className,
  children,
}) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent aria-describedby={undefined} className={cn('max-w-115', className)}>
      <form
        noValidate
        className="flex flex-col gap-3"
        onSubmit={event => {
          event.preventDefault();
          event.stopPropagation();
          onSubmit();
        }}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {children}
        <DialogFooter>
          <Button type="button" variant="soft" onClick={() => onOpenChange(false)}>
            Скасувати
          </Button>
          <SubmitButton type="submit" danger={danger} isLoading={isLoading} disabled={disabled}>
            {submitLabel}
          </SubmitButton>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
);
