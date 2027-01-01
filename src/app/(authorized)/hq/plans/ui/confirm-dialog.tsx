import { FC } from 'react';

import { Button } from '@/shared/ui/atoms/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/organisms/dialog';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: () => void;
};

export const ConfirmDialog: FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel,
  onClose,
  onConfirm,
}) => (
  <Dialog open={open} onOpenChange={isOpen => !isOpen && onClose()}>
    <DialogContent showCloseButton={false} className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle className="text-xl leading-tight font-bold">{title}</DialogTitle>
        <DialogDescription className="text-base text-zinc-300">{description}</DialogDescription>
      </DialogHeader>
      <div className="flex justify-end gap-2">
        <Button type="button" size="md" variant="soft" onClick={onClose}>
          Скасувати
        </Button>
        <Button
          type="button"
          size="md"
          onClick={() => {
            onClose();
            onConfirm();
          }}>
          {confirmLabel}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);
