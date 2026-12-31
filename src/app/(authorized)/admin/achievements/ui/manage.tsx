'use client';

import { FC, useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';

import { Achievement } from '@/shared/sdk/types';
import { Input } from '@/shared/ui/atoms/input';
import { Textarea } from '@/shared/ui/atoms/textarea';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { SquareImageField } from '@/shared/ui/organisms/square-image-field';
import { ManageAchievementState } from '../state/manage-achievements.state';

type ManageAchievementModalProps = {
  state: ManageAchievementState;
  onCreateSuccess?: (achievement: Achievement) => void;
  onUpdateSuccess?: (achievement: Achievement) => void;
  onDeleteSuccess?: () => void;
};

export const ManageAchievementModal: FC<ManageAchievementModalProps> = observer(
  ({ state, onCreateSuccess, onUpdateSuccess, onDeleteSuccess }) => {
    const { isOpen, payload } = state.modal;
    const { isLoading } = state.loader;
    const achievement = payload?.achievement;
    const isEdit = Boolean(achievement?.id);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [icon, setIcon] = useState<File | null>(null);
    const [isCropping, setIsCropping] = useState(false);

    useEffect(() => {
      setTitle(achievement?.title ?? '');
      setDescription(achievement?.description ?? '');
      setIcon(null);
      setIsCropping(false);
    }, [isOpen, achievement]);

    const canSubmit = Boolean(title.trim() && description.trim()) && (isEdit || Boolean(icon)) && !isCropping;

    const handleSubmit = async () => {
      if (!canSubmit) return;

      const trimmedTitle = title.trim();
      const trimmedDescription = description.trim();

      if (achievement?.id) {
        const dto = {
          id: achievement.id,
          ...(trimmedTitle !== achievement.title && { title: trimmedTitle }),
          ...(trimmedDescription !== achievement.description && { description: trimmedDescription }),
          ...(icon && { icon }),
        };

        await state.updateAchievement(dto, onUpdateSuccess);
        return;
      }

      if (!icon) return;

      await state.createAchievement({ title: trimmedTitle, description: trimmedDescription, icon }, onCreateSuccess);
    };

    return (
      <>
        <FormDialog
          open={isOpen && payload?.mode === 'manage'}
          onOpenChange={state.modal.switch}
          title={isEdit ? 'Редагувати нагороду' : 'Нова нагорода'}
          submitLabel={isEdit ? 'Зберегти' : 'Створити'}
          isLoading={isLoading}
          disabled={!canSubmit}
          onSubmit={() => void handleSubmit()}>
          <SquareImageField
            value={icon}
            onChange={setIcon}
            existingUrl={achievement?.icon?.url}
            fileName="achievement-icon"
            alt={title || 'Іконка нагороди'}
            emptyText="Оберіть іконку"
            selectLabel="Обрати іконку"
            changeLabel="Змінити іконку"
            disabled={isLoading}
            onCroppingChange={setIsCropping}
          />

          {!isCropping && (
            <>
              <Input
                autoFocus
                autoComplete="off"
                label="Назва"
                value={title}
                disabled={isLoading}
                onChange={event => setTitle(event.target.value)}
              />
              <Textarea
                label="Опис"
                value={description}
                disabled={isLoading}
                onChange={event => setDescription(event.target.value)}
              />
            </>
          )}
        </FormDialog>

        <ConfirmDialog
          open={isOpen && payload?.mode === 'delete'}
          onOpenChange={state.modal.switch}
          title="Видалити нагороду?"
          confirmLabel="Видалити"
          danger
          isLoading={isLoading}
          onConfirm={() => {
            if (achievement?.id) void state.deleteAchievement(achievement.id, onDeleteSuccess);
          }}>
          <DialogLead>
            Нагороду «<b className="font-semibold text-white">{achievement?.title}</b>» буде видалено. Цю дію не можна
            скасувати.
          </DialogLead>
        </ConfirmDialog>
      </>
    );
  },
);
