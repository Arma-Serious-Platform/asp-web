import { ColumnDef } from '@tanstack/react-table';
import dayjs from 'dayjs';

import { UserNicknameText } from '@/entities/user/ui/user-text';
import { ApiKey } from '@/shared/sdk/api-keys/api-keys.schemas';
import { DeleteButton, EditButton } from '../ui/row-actions';
import { apiKeysPageState } from './state/api-keys-page.state';

export const columns: ColumnDef<ApiKey>[] = [
  {
    id: 'name',
    header: 'Назва',
    meta: { width: 'minmax(0,1.3fr)' },
    cell: ({ row }) => row.original.name,
  },
  {
    id: 'keyPrefix',
    header: 'Префікс ключа',
    meta: { label: 'Префікс ключа' },
    cell: ({ row }) => <code className="text-[0.9375rem] text-zinc-300">{row.original.keyPrefix}…</code>,
  },
  {
    id: 'createdBy',
    header: 'Створив',
    meta: { label: 'Створив' },
    cell: ({ row }) =>
      row.original.createdBy ? (
        <UserNicknameText user={row.original.createdBy} link className="font-semibold" />
      ) : (
        <span className="text-zinc-400">—</span>
      ),
  },
  {
    id: 'lastUsedAt',
    header: 'Останнє використання',
    meta: { width: 'minmax(0,1.1fr)', label: 'Останнє використання' },
    cell: ({ row }) =>
      row.original.lastUsedAt ? (
        dayjs(row.original.lastUsedAt).format('DD.MM.YYYY HH:mm')
      ) : (
        <span className="text-zinc-400">—</span>
      ),
  },
  {
    id: 'createdAt',
    header: 'Створено',
    meta: { width: 'minmax(0,1.1fr)', label: 'Створено' },
    cell: ({ row }) => (
      <span className="text-zinc-300">{dayjs(row.original.createdAt).format('DD.MM.YYYY HH:mm')}</span>
    ),
  },
  {
    id: 'actions',
    meta: { width: '5.375rem' },
    cell: ({ row }) => {
      const apiKey = row.original;
      const { modal } = apiKeysPageState.manage;

      return (
        <>
          <EditButton
            label="Редагувати назву"
            name={apiKey.name}
            onClick={() => modal.open({ apiKey, mode: 'manage' })}
          />
          <DeleteButton name={apiKey.name} onClick={() => modal.open({ apiKey, mode: 'delete' })} />
        </>
      );
    },
  },
];
