'use client';

import { FC, useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';

import { ApiKey } from '@/shared/sdk/api-keys/api-keys.schemas';
import { Button } from '@/shared/ui/atoms/button';
import { Input } from '@/shared/ui/atoms/input';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/organisms/dialog';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { CopyField } from '../../ui/copy-field';
import { ManageApiKeysState } from '../state/manage-api-keys.state';

type ManageApiKeysModalProps = {
  state: ManageApiKeysState;
  onCreateSuccess?: (apiKey: ApiKey) => void;
  onUpdateSuccess?: (apiKey: ApiKey) => void;
  onDeleteSuccess?: () => void;
};

export const ManageApiKeysModal: FC<ManageApiKeysModalProps> = observer(
  ({ state, onCreateSuccess, onUpdateSuccess, onDeleteSuccess }) => {
    const { isOpen, payload } = state.modal;
    const { isLoading } = state.loader;
    const apiKey = payload?.apiKey;
    const isEdit = Boolean(apiKey?.id) && payload?.mode === 'manage';
    const [name, setName] = useState('');

    useEffect(() => {
      if (isOpen && payload?.mode === 'manage') setName(apiKey?.name ?? '');
      if (!isOpen) {
        setName('');
        state.clearCreatedKey();
      }
    }, [isOpen, payload?.mode, apiKey]);

    const handleOpenChange = (open: boolean) => !open && state.modal.close();

    const handleSubmit = async () => {
      if (!name.trim()) return;

      if (isEdit && apiKey?.id) {
        await state.update(apiKey.id, name.trim(), onUpdateSuccess);
        return;
      }

      await state.create(name.trim(), onCreateSuccess);
    };

    return (
      <>
        <FormDialog
          open={isOpen && payload?.mode === 'manage'}
          onOpenChange={handleOpenChange}
          title={isEdit ? 'Редагувати API ключ' : 'Створити API ключ'}
          submitLabel={isEdit ? 'Зберегти' : 'Створити'}
          isLoading={isLoading}
          disabled={!name.trim()}
          onSubmit={() => void handleSubmit()}>
          <Input
            autoFocus
            autoComplete="off"
            label="Назва"
            placeholder="Назва інтеграції"
            value={name}
            onChange={event => setName(event.target.value)}
          />
        </FormDialog>

        <Dialog open={isOpen && payload?.mode === 'created'} onOpenChange={handleOpenChange}>
          <DialogContent aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>API ключ створено</DialogTitle>
            </DialogHeader>
            <DialogLead>Скопіюйте ключ зараз. Після закриття вікна повний ключ більше не буде доступний.</DialogLead>
            <CopyField label="Ключ" value={state.createdKey ?? ''} highlight />
            <DialogFooter>
              <Button onClick={() => state.modal.close()}>Зрозуміло</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <ConfirmDialog
          open={isOpen && payload?.mode === 'delete'}
          onOpenChange={handleOpenChange}
          title="Видалити API ключ?"
          confirmLabel="Видалити"
          danger
          isLoading={isLoading}
          onConfirm={() => apiKey?.id && void state.delete(apiKey.id, onDeleteSuccess)}>
          <DialogLead>
            Інтеграції з ключем «<b className="font-semibold text-white">{apiKey?.name}</b>» перестануть працювати. Цю
            дію не можна скасувати.
          </DialogLead>
        </ConfirmDialog>
      </>
    );
  },
);
