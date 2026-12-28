'use client';

import { FC } from 'react';
import { observer } from 'mobx-react-lite';

import { State } from '@/shared/sdk/types';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { plural } from '@/shared/utils/plural';
import { ChangeMissionStateState } from '../state/change-mission-state.state';
import { MissionSubject } from './mission-subject';

type ChangeMissionStateModalProps = {
  state: ChangeMissionStateState;
  model?: ChangeMissionStateState;
  onSuccess?: (state: State) => void | Promise<void>;
};

export const ChangeMissionStateModal: FC<ChangeMissionStateModalProps> = observer(
  ({ state: stateProp, model, onSuccess }) => {
    const state = stateProp ?? model!;
    const payload = state.visibility.payload;

    if (!payload) return null;

    const { mission } = payload;
    const isArchiveAction = payload.state === State.ARCHIVED;
    const versionsCount = mission.missionVersions?.length ?? 0;

    return (
      <ConfirmDialog
        open={state.visibility.isOpen}
        onOpenChange={state.visibility.switch}
        title={isArchiveAction ? 'Архівувати місію?' : 'Повернути з архіву?'}
        confirmLabel={isArchiveAction ? 'Архівувати' : 'Повернути'}
        danger={isArchiveAction}
        isLoading={state.loader.isLoading}
        onConfirm={() => state.changeState(onSuccess)}>
        <MissionSubject mission={mission}>
          {!isArchiveAction && 'В архіві'}
          {isArchiveAction &&
            versionsCount > 0 &&
            `${versionsCount} ${plural(versionsCount, 'версія', 'версії', 'версій')}`}
        </MissionSubject>
        <DialogLead className="mt-3.5">
          {isArchiveAction
            ? 'Створювати та редагувати версії не можна буде, доки місію не повернуть з архіву.'
            : 'Версії знову можна буде створювати та редагувати.'}
        </DialogLead>
      </ConfirmDialog>
    );
  },
);
