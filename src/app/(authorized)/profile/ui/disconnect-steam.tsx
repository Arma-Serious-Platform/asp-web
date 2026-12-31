'use client';

import { DisconnectSteamState } from '../state/disconnect-steam.state';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { observer } from 'mobx-react-lite';
import { FC } from 'react';

const DisconnectSteamModal: FC<{
  model: DisconnectSteamState;
  onSuccess?: () => void;
}> = observer(({ model, onSuccess }) => (
  <ConfirmDialog
    danger
    open={model.modal.isOpen}
    onOpenChange={model.modal.switch}
    title="Відв’язати Steam?"
    confirmLabel="Відв’язати"
    isLoading={model.loader.isLoading}
    onConfirm={() => void model.disconnect(onSuccess)}>
    <DialogLead>Ви не зможете грати на сервері, доки не підключите Steam знову.</DialogLead>
  </ConfirmDialog>
));

export { DisconnectSteamModal };
