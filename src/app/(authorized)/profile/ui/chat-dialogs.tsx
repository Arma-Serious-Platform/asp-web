'use client';

import { FC, useId, useState } from 'react';

import { PlayerPicker } from '@/entities/user/ui/player-picker';
import type { User } from '@/shared/sdk/types';
import { Field, FIELD_ROW_CLASS_NAME, Optional } from '@/shared/ui/atoms/field';
import { DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { cn } from '@/shared/utils/cn';

import { TALL_DIALOG_CLASS_NAME } from './profile-elements';

type ChatDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: User[];
  isLoading: boolean;
};

/** Новий чат: один гравець — особистий, кілька — груповий. Якщо особистий уже є, вікно його відкриває. */
export const CreateChatDialog: FC<
  ChatDialogProps & {
    hasDirectChat: (userId: string) => boolean;
    onOpenDirectChat: (user: User) => void;
    onCreate: (userIds: string[], name: string) => void;
  }
> = props => (
  // Ключ починає вікно з чистого вибору щоразу, як його відкривають.
  <CreateChatForm key={String(props.open)} {...props} />
);

const CreateChatForm: typeof CreateChatDialog = ({
  open,
  onOpenChange,
  users,
  isLoading,
  hasDirectChat,
  onOpenDirectChat,
  onCreate,
}) => {
  const [userIds, setUserIds] = useState<string[]>([]);
  const [name, setName] = useState('');
  const nameId = useId();

  const existingChatUser =
    userIds.length === 1 && hasDirectChat(userIds[0]) ? users.find(user => user.id === userIds[0]) : undefined;

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      className={cn(TALL_DIALOG_CLASS_NAME, 'max-w-130')}
      title="Новий чат"
      submitLabel={!userIds.length ? 'Оберіть гравців' : existingChatUser ? 'Відкрити чат' : 'Створити чат'}
      disabled={!userIds.length}
      isLoading={isLoading}
      onSubmit={() => (existingChatUser ? onOpenDirectChat(existingChatUser) : onCreate(userIds, name))}>
      <PlayerPicker
        multiple
        users={users}
        value={userIds}
        onChange={setUserIds}
        label="Гравці"
        getNote={user => (hasDirectChat(user.id) ? 'Особистий чат уже є' : undefined)}
        disabled={isLoading}
      />
      {!existingChatUser && (
        <Field
          id={nameId}
          label={
            <>
              Назва чату
              <Optional />
            </>
          }>
          <input
            id={nameId}
            autoComplete="off"
            value={name}
            disabled={isLoading}
            className={cn(FIELD_ROW_CLASS_NAME, 'block')}
            onChange={event => setName(event.target.value)}
          />
        </Field>
      )}
    </FormDialog>
  );
};

/** Додати гравців до групового чату. */
export const AddChatMembersDialog: FC<
  ChatDialogProps & { chatTitle: string; onAdd: (userIds: string[]) => void }
> = props => <AddChatMembersForm key={String(props.open)} {...props} />;

const AddChatMembersForm: typeof AddChatMembersDialog = ({
  open,
  onOpenChange,
  users,
  isLoading,
  chatTitle,
  onAdd,
}) => {
  const [userIds, setUserIds] = useState<string[]>([]);

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      className={cn(TALL_DIALOG_CLASS_NAME, 'max-w-130')}
      title="Додати учасників"
      submitLabel={userIds.length ? `Додати: ${userIds.length}` : 'Оберіть гравців'}
      disabled={!userIds.length}
      isLoading={isLoading}
      onSubmit={() => onAdd(userIds)}>
      <DialogLead>
        Чат <b className="text-white">«{chatTitle}»</b>
      </DialogLead>
      <PlayerPicker
        multiple
        users={users}
        value={userIds}
        onChange={setUserIds}
        label="Гравці, яких ще немає в чаті"
        disabled={isLoading}
      />
    </FormDialog>
  );
};
