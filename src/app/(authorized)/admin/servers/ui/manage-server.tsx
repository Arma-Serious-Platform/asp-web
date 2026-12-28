import { FC, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { observer } from 'mobx-react-lite';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { CreateServerDto, Server, ServerStatus, ServerStatusSchema } from '@/shared/sdk/types';
import { Input, NumericInput } from '@/shared/ui/atoms/input';
import { SwitchRow } from '@/shared/ui/atoms/switch';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { manageServerState, ManageServerState } from '../state/manage-server.state';

const createServerSchema = (existedServers: Server[], editingServerId?: string) =>
  z.object({
    name: z
      .string()
      .min(1, 'Вкажіть назву')
      .refine(name => !existedServers.some(server => server.name === name && server.id !== editingServerId), {
        message: 'Назва сервера вже існує',
      }),
    ip: z.string().min(1, 'Вкажіть IP'),
    port: z.number({ error: 'Вкажіть порт' }),
    status: ServerStatusSchema,
  });

const ManageServerModal: FC<{
  state?: ManageServerState;
  model?: ManageServerState;
  existedServers?: Server[];
  onCreateSuccess?: (server: Server) => void;
  onUpdateSuccess?: (server: Server) => void;
  onDeleteSuccess?: (server: Server) => void;
}> = observer(({ state: stateProp, model, existedServers = [], onCreateSuccess, onUpdateSuccess, onDeleteSuccess }) => {
  const state = stateProp ?? model ?? manageServerState;
  const { isOpen, payload } = state.modal;
  const server = payload?.server;
  const isEdit = Boolean(server?.id);

  const form = useForm<CreateServerDto>({
    resolver: zodResolver(createServerSchema(existedServers, server?.id)),
    defaultValues: { name: '', ip: '', port: 2302, status: ServerStatus.ACTIVE },
  });

  const onSubmit = (data: CreateServerDto) =>
    server?.id
      ? state.updateServer({ ...data, id: server.id }, onUpdateSuccess)
      : state.createServer(data, onCreateSuccess);

  useEffect(() => {
    if (isOpen) {
      form.reset({
        name: server?.name || '',
        ip: server?.ip || '',
        port: server?.port || 2302,
        status: server?.status || ServerStatus.ACTIVE,
      });
    } else {
      state.modal.clearPayload();
    }
  }, [isOpen]);

  return (
    <>
      <FormDialog
        open={isOpen && payload?.mode !== 'delete'}
        onOpenChange={state.modal.switch}
        title={isEdit ? 'Редагувати сервер' : 'Створити сервер'}
        submitLabel={isEdit ? 'Зберегти' : 'Створити'}
        isLoading={state.loader.isLoading}
        onSubmit={form.handleSubmit(onSubmit)}>
        <Controller
          control={form.control}
          name="name"
          render={({ field }) => (
            <Input
              {...field}
              autoFocus
              autoComplete="off"
              label="Назва сервера"
              error={form.formState.errors.name?.message}
            />
          )}
        />
        <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
          <Controller
            control={form.control}
            name="ip"
            render={({ field }) => (
              <Input {...field} autoComplete="off" label="IP сервера" error={form.formState.errors.ip?.message} />
            )}
          />
          <Controller
            control={form.control}
            name="port"
            render={({ field }) => (
              <NumericInput
                {...field}
                onChange={event => field.onChange(event.target.value ? Number(event.target.value) : undefined)}
                label="Порт"
                maxLength={5}
                error={form.formState.errors.port?.message}
              />
            )}
          />
        </div>
        <Controller
          control={form.control}
          name="status"
          render={({ field }) => (
            <SwitchRow
              title={field.value === ServerStatus.ACTIVE ? 'Активний' : 'Неактивний'}
              checked={field.value === ServerStatus.ACTIVE}
              onChange={checked => field.onChange(checked ? ServerStatus.ACTIVE : ServerStatus.INACTIVE)}
            />
          )}
        />
      </FormDialog>

      <ConfirmDialog
        open={isOpen && payload?.mode === 'delete'}
        onOpenChange={state.modal.switch}
        title="Видалити сервер?"
        confirmLabel="Видалити"
        danger
        isLoading={state.loader.isLoading}
        onConfirm={() => state.deleteServer(server?.id || '', onDeleteSuccess)}>
        <DialogLead>
          Сервер «<b className="font-semibold text-white">{server?.name}</b>» буде видалено. Цю дію не можна скасувати.
        </DialogLead>
      </ConfirmDialog>
    </>
  );
});

export { ManageServerModal };
