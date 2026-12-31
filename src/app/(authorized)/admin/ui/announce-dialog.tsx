'use client';

import { FC, PropsWithChildren, useEffect, useState } from 'react';

import { CheckboxRow } from '@/shared/ui/atoms/checkbox';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';

type AnnounceDialogProps = PropsWithChildren<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isLoading: boolean;
  onSend: (channels: { telegram: boolean; discord: boolean }) => void;
}>;

/** Куди надіслати сповіщення про анонс або новину. */
export const AnnounceDialog: FC<AnnounceDialogProps> = ({ open, onOpenChange, isLoading, onSend, children }) => {
  const [telegram, setTelegram] = useState(true);
  const [discord, setDiscord] = useState(true);

  useEffect(() => {
    if (!open) return;

    setTelegram(true);
    setDiscord(true);
  }, [open]);

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Надіслати сповіщення"
      confirmLabel="Надіслати"
      isLoading={isLoading}
      disabled={!telegram && !discord}
      onConfirm={() => onSend({ telegram, discord })}>
      <DialogLead>{children}</DialogLead>
      <div role="group" aria-label="Канали" className="grid gap-0.5">
        <CheckboxRow checked={telegram} onChange={setTelegram}>
          Telegram
        </CheckboxRow>
        <CheckboxRow checked={discord} onChange={setDiscord}>
          Discord
        </CheckboxRow>
      </div>
    </ConfirmDialog>
  );
};
