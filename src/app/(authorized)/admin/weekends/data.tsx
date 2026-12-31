import { WeekendModel } from '@/entities/weekend/weekend.model';
import { ColumnDef } from '@tanstack/react-table';
import { BellIcon, EditIcon, Repeat2Icon, TrashIcon } from 'lucide-react';

import { observer } from 'mobx-react-lite';
import { MenuItem, RowMenu } from '@/shared/ui/moleculas/menu';
import { weekendsPageState } from './state/weekends-page.state';
import { WeekendGamesCell } from './ui/weekend-games-cell';

function formatDate(iso: string | null | undefined) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export const columns: ColumnDef<WeekendModel>[] = [
  {
    accessorKey: 'name',
    header: () => <div>Назва</div>,
    cell: ({ row }) => <div>{row.original.name ?? '—'}</div>,
  },
  {
    accessorKey: 'description',
    header: () => <div>Опис</div>,
    cell: ({ row }) => (
      <div className="max-w-[200px] truncate" title={row.original.data.description}>
        {row.original.data.description ?? '—'}
      </div>
    ),
  },
  {
    accessorKey: 'games',
    header: () => <div>Ігри</div>,
    cell: ({ row }) => (
      <div className="whitespace-normal">
        <WeekendGamesCell games={row.original.data.games} />
      </div>
    ),
  },
  {
    accessorKey: 'published',
    header: () => <div>Опубліковано</div>,
    cell: ({ row }) => <div>{row.original.data.published ? 'Так' : 'Ні'}</div>,
  },
  // {
  //   accessorKey: 'publishedAt',
  //   header: () => <div>Дата публікації</div>,
  //   cell: ({ row }) => <div>{formatDate(row.original.data.publishedAt)}</div>,
  // },
  {
    accessorKey: 'actions',
    header: () => <div>Дії</div>,
    cell: observer(({ row }) => {
      return (
        <RowMenu title={`Дії: ${row.original.name}`}>
          <MenuItem
            icon={<Repeat2Icon />}
            onSelect={() => {
              weekendsPageState.manageWeekend.modal.open({
                weekend: row.original.data,
                mode: 'reverse',
              });
            }}>
            Створити зворотній анонс
          </MenuItem>

          <MenuItem
            icon={<EditIcon />}
            onSelect={() => {
              weekendsPageState.manageWeekend.modal.open({
                weekend: row.original.data,
                mode: 'manage',
              });
            }}>
            Редагувати
          </MenuItem>

          <MenuItem
            icon={<BellIcon />}
            onSelect={() => {
              weekendsPageState.manageWeekend.modal.open({
                weekend: row.original.data,
                mode: 'announce',
              });
            }}>
            Надіслати сповіщення
          </MenuItem>

          <MenuItem
            icon={<TrashIcon />}
            danger
            onSelect={() => {
              weekendsPageState.manageWeekend.modal.open({
                weekend: row.original.data,
                mode: 'delete',
              });
            }}>
            Видалити
          </MenuItem>
        </RowMenu>
      );
    }),
  },
];
