'use client';

import { FC, useEffect, useMemo, useState } from 'react';
import { observer } from 'mobx-react-lite';

import { AchievementOptionContent } from '@/entities/achievement';
import { PlayerSubject } from '@/entities/user/ui/player-subject';
import { Achievement } from '@/shared/sdk/types';
import { Select } from '@/shared/ui/atoms/select';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { ManageUserAchievementsState } from '../state/manage-user-achievements.state';

const areStringArraysEqual = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((value, index) => value === sortedB[index]);
};

const ManageUserAchievementsModal: FC<{
  model: ManageUserAchievementsState;
  onSuccess?: (userId: string, achievements: Achievement[]) => void;
}> = observer(({ model, onSuccess }) => {
  const [draftIds, setDraftIds] = useState<string[]>([]);
  const user = model.user;
  const open = model.visibility.isOpen;

  useEffect(() => {
    if (!open) {
      setDraftIds([]);
      return;
    }

    void model.loadCatalog();
    void model.loadAssigned();
  }, [open, model, user?.id]);

  useEffect(() => {
    if (open) {
      setDraftIds(model.assignedIds);
    }
  }, [open, model.assignedIds]);

  const options = useMemo(
    () =>
      model.catalog.map(achievement => ({
        label: achievement.title,
        value: achievement.id,
        content: <AchievementOptionContent achievement={achievement} />,
      })),
    [model.catalog],
  );

  const handleOpenChange = (next: boolean) => {
    if (!next) setDraftIds([]);
    model.visibility.switch(next);
  };

  const handleConfirm = () => {
    if (!user) return;
    if (areStringArraysEqual(draftIds, model.assignedIds)) return;
    void model.save(draftIds, onSuccess);
  };

  if (!user) return null;

  const unchanged = areStringArraysEqual(draftIds, model.assignedIds);
  const isBusy = model.loader.isLoading || model.catalogLoader.isLoading;

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      className="max-w-130"
      title="Нагороди гравця"
      submitLabel="Зберегти"
      isLoading={model.loader.isLoading}
      disabled={unchanged || isBusy}
      onSubmit={handleConfirm}>
      <PlayerSubject user={user} />
      <Select
        multiple
        canReset
        localSearch
        closeOnSelect={false}
        label="Нагороди"
        placeholder="Оберіть нагороди"
        value={draftIds}
        onChange={setDraftIds}
        options={options}
        isLoading={model.catalogLoader.isLoading}
        disabled={isBusy || options.length === 0}
      />
    </FormDialog>
  );
});

export { ManageUserAchievementsModal };
