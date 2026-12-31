import { IslandModel } from '@/entities/island/island.model';
import { MenuItem, RowMenu } from '@/shared/ui/moleculas/menu';
import { ColumnDef } from '@tanstack/react-table';
import dayjs from 'dayjs';
import { EditIcon, TrashIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { islandsPageState } from './state/islands-page.state';

export const columns: ColumnDef<IslandModel>[] = [
  {
    accessorKey: 'name',
    header: () => <div>Назва</div>,
    cell: ({ row }) => <div>{row.original.name}</div>,
  },
  {
    accessorKey: 'code',
    header: () => <div>Код</div>,
    cell: ({ row }) => <div className="font-mono text-sm">{row.original.data.code}</div>,
  },
  {
    accessorKey: 'createdAt',
    header: () => <div>Створено</div>,
    cell: ({ row }) => (
      <div className="text-sm text-zinc-400">{dayjs(row.original.data.createdAt).format('DD.MM.YYYY HH:mm')}</div>
    ),
  },
  {
    id: 'actions',
    header: () => <div>Дії</div>,
    cell: observer(({ row }) => {
      return (
        <RowMenu title={`Дії: ${row.original.name}`}>
          <MenuItem
            icon={<EditIcon />}
            onSelect={() => islandsPageState.manageIsland.modal.open({ island: row.original.data, mode: 'manage' })}>
            Редагувати
          </MenuItem>
          <MenuItem
            icon={<TrashIcon />}
            danger
            onSelect={() => islandsPageState.manageIsland.modal.open({ island: row.original.data, mode: 'delete' })}>
            Видалити
          </MenuItem>
        </RowMenu>
      );
    }),
  },
];
