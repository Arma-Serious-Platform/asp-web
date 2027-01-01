'use client';

import { FC } from 'react';
import { observer } from 'mobx-react-lite';

import { session } from '@/entities/session/session.state';
import { EMPTY_MISSION, MissionFormWindow } from '@/app/missions/ui/mission-form';
import { CreateMissionState } from '../state/create-mission.state';

const CreateMissionModal: FC<{
  state: CreateMissionState;
  model?: CreateMissionState;
  onSuccess?: (missionId: string) => void;
}> = observer(({ state: stateProp, model, onSuccess }) => {
  const state = stateProp ?? model!;

  return (
    <MissionFormWindow
      isOpen={state.visibility.isOpen}
      onClose={state.visibility.close}
      title="Нова місія"
      submitLabel="Створити місію"
      values={EMPTY_MISSION}
      formKey="new"
      authorId={session.user?.data?.id}
      isLoading={state.loader.isLoading}
      note="Після створення місії ви зможете додати її першу версію."
      onSubmit={(data, image) => state.save(data, image, onSuccess)}
    />
  );
});

export { CreateMissionModal };
