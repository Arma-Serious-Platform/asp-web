'use client';

import { FC, useMemo } from 'react';
import { observer } from 'mobx-react-lite';

import { session } from '@/entities/session/session.state';
import { EMPTY_MISSION, MissionFormValues, MissionFormWindow } from '@/app/missions/ui/mission-form';
import { UpdateMissionState } from '../state/update-mission.state';

const UpdateMissionModal: FC<{
  state: UpdateMissionState;
  model?: UpdateMissionState;
  onSuccess?: () => void;
}> = observer(({ state: stateProp, model, onSuccess }) => {
  const state = stateProp ?? model!;
  const mission = state.visibility.payload?.mission;
  const currentUserId = session.user?.data?.id;
  const isCoauthor = Boolean(currentUserId && mission?.coauthors?.some(coauthor => coauthor.id === currentUserId));

  const values = useMemo<MissionFormValues>(
    () =>
      mission
        ? {
            name: mission.name,
            description: mission.description,
            islandId: mission.island?.id || '',
            missionType: mission.missionType || EMPTY_MISSION.missionType,
            missionObjective: mission.missionObjective || EMPTY_MISSION.missionObjective,
            image: null,
            coauthorIds: mission.coauthors?.map(coauthor => coauthor.id) ?? [],
          }
        : EMPTY_MISSION,
    [mission],
  );

  if (!mission) return null;

  return (
    <MissionFormWindow
      isOpen={state.visibility.isOpen}
      onClose={state.visibility.close}
      title="Редагувати місію"
      submitLabel="Зберегти зміни"
      values={values}
      formKey={`${mission.id}-${mission.updatedAt}`}
      imageUrl={mission.image?.url}
      authorId={mission.authorId}
      coauthors={mission.coauthors}
      canUpdateCoauthors={!isCoauthor}
      isLoading={state.loader.isLoading}
      onSubmit={(data, image) => state.save(data, image, !isCoauthor, onSuccess)}
    />
  );
});

export { UpdateMissionModal };
