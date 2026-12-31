'use client';

import { FC, useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';

import { Specialization } from '@/shared/sdk/types';
import { Input } from '@/shared/ui/atoms/input';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { SquareImageField } from '@/shared/ui/organisms/square-image-field';
import { ManageSpecializationState } from '../state/manage-specializations.state';

const DEFAULT_COLOR = '#84cc16';

type ManageSpecializationModalProps = {
  state: ManageSpecializationState;
  onCreateSuccess?: (specialization: Specialization) => void;
  onUpdateSuccess?: (specialization: Specialization) => void;
  onDeleteSuccess?: (specialization: Specialization) => void;
};

export const ManageSpecializationModal: FC<ManageSpecializationModalProps> = observer(
  ({ state, onCreateSuccess, onUpdateSuccess, onDeleteSuccess }) => {
    const { isOpen, payload } = state.modal;
    const { isLoading } = state.loader;
    const specialization = payload?.specialization;
    const isEdit = Boolean(specialization?.id);

    const [name, setName] = useState('');
    const [color, setColor] = useState(DEFAULT_COLOR);
    const [icon, setIcon] = useState<File | null>(null);
    const [isCropping, setIsCropping] = useState(false);

    useEffect(() => {
      setName(specialization?.name ?? '');
      setColor(specialization?.color || DEFAULT_COLOR);
      setIcon(null);
      setIsCropping(false);
    }, [isOpen, specialization]);

    const handleSubmit = async () => {
      const trimmedName = name.trim();
      if (!trimmedName || isCropping) return;

      if (specialization?.id) {
        const dto = {
          id: specialization.id,
          ...(trimmedName !== specialization.name && { name: trimmedName }),
          ...(color !== (specialization.color || DEFAULT_COLOR) && { color }),
          ...(icon && { icon }),
        };

        await state.updateSpecialization(dto, onUpdateSuccess);
        return;
      }

      await state.createSpecialization({ name: trimmedName, color, icon: icon || undefined }, onCreateSuccess);
    };

    return (
      <>
        <FormDialog
          open={isOpen && payload?.mode === 'manage'}
          onOpenChange={state.modal.switch}
          title={isEdit ? 'Редагувати спеціалізацію' : 'Нова спеціалізація'}
          submitLabel={isEdit ? 'Зберегти' : 'Створити'}
          isLoading={isLoading}
          disabled={!name.trim() || isCropping}
          onSubmit={() => void handleSubmit()}>
          <SquareImageField
            value={icon}
            onChange={setIcon}
            existingUrl={specialization?.icon?.url}
            fileName="specialization-icon"
            alt={name || 'Іконка спеціалізації'}
            emptyText="Без іконки"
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
                value={name}
                disabled={isLoading}
                onChange={event => setName(event.target.value)}
              />
              <div className="flex items-end gap-2">
                <input
                  type="color"
                  aria-label="Обрати колір"
                  value={color}
                  disabled={isLoading}
                  onChange={event => setColor(event.target.value)}
                  className="h-11 w-13 shrink-0 cursor-pointer rounded-lg bg-white/8 p-1.5 disabled:cursor-not-allowed disabled:opacity-45"
                />
                <Input
                  autoComplete="off"
                  label="Колір"
                  value={color}
                  disabled={isLoading}
                  onChange={event => setColor(event.target.value)}
                />
              </div>
            </>
          )}
        </FormDialog>

        <ConfirmDialog
          open={isOpen && payload?.mode === 'delete'}
          onOpenChange={state.modal.switch}
          title="Видалити спеціалізацію?"
          confirmLabel="Видалити"
          danger
          isLoading={isLoading}
          onConfirm={() => {
            if (specialization?.id) void state.deleteSpecialization(specialization.id, onDeleteSuccess);
          }}>
          <DialogLead>
            Спеціалізацію «<b className="font-semibold text-white">{specialization?.name}</b>» буде видалено. Цю дію не
            можна скасувати.
          </DialogLead>
        </ConfirmDialog>
      </>
    );
  },
);
