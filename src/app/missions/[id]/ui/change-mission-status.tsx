'use client';

import { FC } from 'react';
import { observer } from 'mobx-react-lite';

import { MissionModel } from '@/entities/mission/mission.model';
import { Mission, MissionStatus } from '@/shared/sdk/types';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { cn } from '@/shared/utils/cn';
import { ChangeMissionVersionStatusState } from '../state/change-mission-status.state';
import { MissionSubject } from './mission-subject';

const REVIEWER_NOTE = 'Перевіряючим будете вказані ви.';

const STATUS_TEXT: Record<MissionStatus, { title: string; lead: string; confirmLabel: string }> = {
  [MissionStatus.PENDING_APPROVAL]: {
    title: 'Повернути в чергу?',
    lead: 'Версія знову чекатиме перевірки, а перевіряючого буде знято.',
    confirmLabel: 'Повернути',
  },
  [MissionStatus.IN_REVIEW]: { title: 'Взяти на перевірку?', lead: REVIEWER_NOTE, confirmLabel: 'Взяти' },
  [MissionStatus.PENDING_GAME_APPROVAL]: {
    title: 'Потрібна публічна перевірка?',
    lead: REVIEWER_NOTE,
    confirmLabel: 'Підтвердити',
  },
  [MissionStatus.CHANGES_REQUESTED]: {
    title: 'Версія потребує змін?',
    lead: `${REVIEWER_NOTE} Що саме виправити, напишіть у коментарях.`,
    confirmLabel: 'Потребує змін',
  },
  [MissionStatus.APPROVED]: {
    title: 'Підтвердити перевірку?',
    lead: REVIEWER_NOTE,
    confirmLabel: 'Перевірено',
  },
};

const Status: FC<{ status: MissionStatus }> = ({ status }) => (
  <span className={cn('flex items-center gap-2', MissionModel.statusTextColors[status])}>
    <i aria-hidden className="size-2.25 shrink-0 rounded-full bg-current" />
    {MissionModel.statusLabels[status]}
  </span>
);

const ChangeMissionVersionStatusModal: FC<{
  mission: Mission;
  state?: ChangeMissionVersionStatusState;
  model?: ChangeMissionVersionStatusState;
  onSuccess?: (status: MissionStatus) => void;
}> = observer(({ mission, state: stateProp, model, onSuccess }) => {
  const state = (stateProp ?? model)!;
  const payload = state.visibility.payload;

  if (!payload) return null;

  const { version, status, missionId } = payload;
  const text = STATUS_TEXT[status];

  return (
    <ConfirmDialog
      open={state.visibility.isOpen}
      onOpenChange={state.visibility.switch}
      title={text.title}
      confirmLabel={text.confirmLabel}
      danger={status === MissionStatus.CHANGES_REQUESTED}
      isLoading={state.loader.isLoading}
      onConfirm={() => state.changeStatus(missionId, version.id, status, onSuccess)}>
      <MissionSubject mission={mission}>Версія {version.version}</MissionSubject>
      <p className="mt-4 mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-lg leading-snug font-semibold">
        <Status status={version.status} />
        <span aria-label="стане">→</span>
        <Status status={status} />
      </p>
      <DialogLead>{text.lead}</DialogLead>
    </ConfirmDialog>
  );
});

export { ChangeMissionVersionStatusModal };
