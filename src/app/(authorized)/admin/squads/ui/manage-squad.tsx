import { FC, useEffect, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { observer } from 'mobx-react-lite';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { mapUsersToSelectOptions, withCurrentLeaderOption } from '@/entities/user/ui/user-select-options';
import { Squad, UpdateSquadDto } from '@/shared/sdk/types';
import { Input } from '@/shared/ui/atoms/input';
import { Select } from '@/shared/ui/atoms/select';
import { ConfirmDialog, DialogLead, DialogNote } from '@/shared/ui/organisms/confirm-dialog';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { SquareImageField } from '@/shared/ui/organisms/square-image-field';
import { ManageSquadState } from '../state/manage-squad.state';

type ManageSquadFormDto = {
  name: string;
  tag: string;
  leaderId: string;
  sideId: string;
  activeCount?: number;
};

const createManageSquadSchema = (getExistedSquads: () => Squad[], editingSquadId?: string) =>
  z
    .object({
      name: z.string().min(1, 'Вкажіть назву'),
      tag: z.string().min(1, 'Вкажіть тег'),
      leaderId: z.string().min(1, 'Оберіть лідера'),
      sideId: z.string().min(1, 'Оберіть сторону'),
      activeCount: z.number().optional(),
    })
    .superRefine((data, ctx) => {
      const existedSquads = getExistedSquads();

      if (existedSquads.some(squad => squad.name === data.name && squad.id !== editingSquadId)) {
        ctx.addIssue({ code: 'custom', message: 'Назва загону вже зайнята', path: ['name'] });
      }

      if (existedSquads.some(squad => squad.tag === data.tag && squad.id !== editingSquadId)) {
        ctx.addIssue({ code: 'custom', message: 'Тег вже зайнятий', path: ['tag'] });
      }
    });

const ManageSquadModal: FC<{
  model: ManageSquadState;
  existedSquads?: Squad[];
  onCreateSuccess?: (squad: Squad) => void;
  onUpdateSuccess?: (squad: Squad) => void;
  onDeleteSuccess?: (squad: Squad) => void;
}> = observer(({ model, existedSquads = [], onCreateSuccess, onUpdateSuccess, onDeleteSuccess }) => {
  const existedSquadsRef = useRef(existedSquads);
  existedSquadsRef.current = existedSquads;
  const editingSquadId = model.modal.payload?.squad?.id;

  const form = useForm<ManageSquadFormDto>({
    mode: 'onChange',
    resolver: zodResolver(createManageSquadSchema(() => existedSquadsRef.current, editingSquadId)),
    defaultValues: {
      name: '',
      tag: '',
      leaderId: '',
      sideId: '',
    },
  });

  const isEdit = Boolean(model.modal.payload?.squad?.id);
  const [file, setFile] = useState<File | null>(null);
  const [isCropping, setIsCropping] = useState(false);

  const { tag, sideId } = form.watch();
  const { errors } = form.formState;

  const onSubmit = async (data: ManageSquadFormDto) => {
    if (isEdit) {
      const dto: UpdateSquadDto = {
        id: model.modal.payload?.squad?.id || '',
      };

      if (data.activeCount !== model.modal.payload?.squad?.activeCount) {
        dto.activeCount = data.activeCount;
      }

      if (data.name !== model.modal.payload?.squad?.name) {
        dto.name = data.name;
      }

      if (data.tag !== model.modal.payload?.squad?.tag) {
        dto.tag = data.tag;
      }

      if (data.leaderId !== model.modal.payload?.squad?.leader?.id) {
        dto.leaderId = data.leaderId;
      }

      if (data.sideId !== model.modal.payload?.squad?.side?.id) {
        dto.sideId = data.sideId;
      }

      if (file) {
        dto.logo = file;
      }

      model.updateSquad(dto, onUpdateSuccess);
    } else {
      model.createSquad({ ...data, logo: file || undefined }, onCreateSuccess);
    }
  };

  useEffect(() => {
    if (model.modal.isOpen) {
      model.init();

      form.setValue('name', model.modal.payload?.squad?.name || '');
      form.setValue('tag', model.modal.payload?.squad?.tag || '');
      form.setValue('leaderId', model.modal.payload?.squad?.leader?.id || '');
      form.setValue('sideId', model.modal.payload?.squad?.side?.id || '');
      form.setValue('activeCount', model.modal.payload?.squad?.activeCount || 0);
    }

    if (!model.modal.isOpen) {
      form.reset();
      model.reset();
      setFile(null);
      setIsCropping(false);
    }
  }, [model.modal.isOpen]);

  const { isOpen, payload } = model.modal;
  const { isLoading } = model.loader;

  // Читаємо стан тут, а не в render полів: інакше вони не оновляться, коли списки завантажаться.
  const sideOptions = model.sides.options;
  const isLoadingSides = model.sides.pagination.preloader.isLoading;
  const isLoadingUsers = model.users.pagination.preloader.isLoading;
  const leaderOptions = withCurrentLeaderOption(
    mapUsersToSelectOptions(model.users.pagination.data),
    payload?.squad?.leader,
  );

  return (
    <>
      <FormDialog
        open={isOpen && payload?.mode !== 'delete'}
        onOpenChange={model.modal.switch}
        className="max-w-130"
        title={isEdit ? 'Редагувати загін' : 'Створити загін'}
        submitLabel={isEdit ? 'Зберегти' : 'Створити'}
        isLoading={isLoading}
        disabled={isCropping}
        onSubmit={form.handleSubmit(onSubmit)}>
        <SquareImageField
          value={file}
          onChange={setFile}
          existingUrl={payload?.squad?.logo?.url}
          fileName="squad-logo"
          alt="Лого загону"
          emptyText="Без лого"
          selectLabel="Обрати лого"
          changeLabel="Змінити лого"
          disabled={isLoading}
          onCroppingChange={setIsCropping}
        />

        {!isCropping && (
          <>
            <Controller
              control={form.control}
              name="name"
              render={({ field }) => (
                <Input {...field} autoComplete="off" label="Назва загону" error={errors.name?.message} />
              )}
            />
            <div>
              <Controller
                control={form.control}
                name="tag"
                render={({ field }) => (
                  <Input {...field} autoComplete="off" label="Тег загону" error={errors.tag?.message} />
                )}
              />
              {tag && <DialogNote className="mt-1">Тег буде виглядати так: [{tag}]</DialogNote>}
            </div>
            <Controller
              control={form.control}
              name="sideId"
              render={({ field }) => (
                <Select
                  required
                  label="Сторона загону"
                  placeholder="Оберіть сторону"
                  options={sideOptions}
                  isLoading={isLoadingSides}
                  value={field.value || null}
                  onChange={value => field.onChange(value ?? '')}
                  error={errors.sideId?.message}
                />
              )}
            />
            <Controller
              control={form.control}
              name="leaderId"
              render={({ field }) => (
                <Select
                  required
                  localSearch
                  label="Лідер загону"
                  placeholder={sideId ? 'Оберіть лідера' : 'Спершу оберіть сторону'}
                  options={leaderOptions}
                  isLoading={isLoadingUsers}
                  disabled={!sideId}
                  value={field.value || null}
                  onChange={value => field.onChange(value ?? '')}
                  error={errors.leaderId?.message}
                />
              )}
            />
          </>
        )}
      </FormDialog>

      <ConfirmDialog
        open={isOpen && payload?.mode === 'delete'}
        onOpenChange={model.modal.switch}
        title="Видалити загін?"
        confirmLabel="Видалити"
        danger
        isLoading={isLoading}
        onConfirm={() => void model.deleteSquad(payload?.squad?.id || '', onDeleteSuccess)}>
        <DialogLead>
          Загін «<b className="font-semibold text-white">{payload?.squad?.name}</b>» буде видалено. Цю дію не можна
          скасувати.
        </DialogLead>
      </ConfirmDialog>
    </>
  );
});

export { ManageSquadModal };
