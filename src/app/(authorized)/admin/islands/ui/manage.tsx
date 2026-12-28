'use client';

import { FC, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { observer } from 'mobx-react-lite';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { CreateIslandDto, Island } from '@/shared/sdk/types';
import { Input } from '@/shared/ui/atoms/input';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { ManageIslandState } from '../state/manage-islands.state';

const islandFormSchema = z.object({
  name: z.string().min(1, 'Вкажіть назву'),
  code: z.string().min(1, 'Вкажіть код'),
});

const ManageIslandModal: FC<{
  state: ManageIslandState;
  onCreateSuccess?: (island: Island) => void;
  onUpdateSuccess?: (island: Island) => void;
  onDeleteSuccess?: () => void;
}> = observer(({ state, onCreateSuccess, onUpdateSuccess, onDeleteSuccess }) => {
  const { isOpen, payload } = state.modal;
  const island = payload?.island;
  const isEdit = Boolean(island?.id);

  const form = useForm<CreateIslandDto>({
    resolver: zodResolver(islandFormSchema),
    defaultValues: { name: '', code: '' },
  });

  const onSubmit = async (data: CreateIslandDto) => {
    if (island?.id) {
      await state.updateIsland(island.id, data, onUpdateSuccess);
    } else {
      await state.createIsland(data, onCreateSuccess);
    }
  };

  useEffect(() => {
    if (isOpen) form.reset({ name: island?.name ?? '', code: island?.code ?? '' });
  }, [isOpen, island, form]);

  return (
    <>
      <FormDialog
        open={isOpen && payload?.mode === 'manage'}
        onOpenChange={state.modal.switch}
        title={isEdit ? 'Редагувати острів' : 'Новий острів'}
        submitLabel={isEdit ? 'Зберегти' : 'Створити'}
        isLoading={state.loader.isLoading}
        onSubmit={form.handleSubmit(onSubmit)}>
        <Controller
          control={form.control}
          name="name"
          render={({ field }) => (
            <Input {...field} autoFocus autoComplete="off" label="Назва" error={form.formState.errors.name?.message} />
          )}
        />
        <Controller
          control={form.control}
          name="code"
          render={({ field }) => (
            <Input {...field} autoComplete="off" label="Код" error={form.formState.errors.code?.message} />
          )}
        />
      </FormDialog>

      <ConfirmDialog
        open={isOpen && payload?.mode === 'delete'}
        onOpenChange={state.modal.switch}
        title="Видалити острів?"
        confirmLabel="Видалити"
        danger
        isLoading={state.loader.isLoading}
        onConfirm={() => {
          if (island?.id) void state.deleteIsland(island.id, onDeleteSuccess);
        }}>
        <DialogLead>
          Острів «<b className="font-semibold text-white">{island?.name}</b>» буде видалено. Цю дію не можна скасувати.
        </DialogLead>
      </ConfirmDialog>
    </>
  );
});

export { ManageIslandModal };
