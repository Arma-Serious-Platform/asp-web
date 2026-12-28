'use client';

import { FC } from 'react';
import { observer } from 'mobx-react-lite';

import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { DeleteMissionState } from '../state/delete-mission.state';

type DeleteMissionModalProps = {
  state: DeleteMissionState;
  model?: DeleteMissionState;
  onConfirm: (missionId: string) => Promise<void>;
};

export const DeleteMissionModal: FC<DeleteMissionModalProps> = observer(({ state: stateProp, model, onConfirm }) => {
  const state = stateProp ?? model!;
  const payload = state.visibility.payload;

  if (!payload) return null;

  const handleDelete = async () => {
    try {
      state.loader.start();
      await onConfirm(payload.missionId);
      state.visibility.close();
    } finally {
      state.loader.stop();
    }
  };

  return (
    <ConfirmDialog
      open={state.visibility.isOpen}
      onOpenChange={state.visibility.switch}
      title="Видалити місію?"
      confirmLabel="Видалити місію"
      danger
      isLoading={state.loader.isLoading}
      onConfirm={handleDelete}>
      <DialogLead>
        Місія «<strong className="font-semibold text-white">{payload.missionName}</strong>», усі її версії та коментарі
        зникнуть назавжди.
      </DialogLead>
      <p className="mt-3.5 rounded-xl bg-amber-700/28 px-4 py-3 text-[1.0625rem] leading-snug text-amber-200">
        Ігри з цією місією теж зникнуть з анонсів.
      </p>
    </ConfirmDialog>
  );
});
