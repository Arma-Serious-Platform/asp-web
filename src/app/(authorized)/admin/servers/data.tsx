import { Server, ServerStatus } from '@/shared/sdk/types';
import { ColumnDef } from '@tanstack/react-table';
import { BanIcon, EditIcon, HandHeartIcon, TrashIcon } from 'lucide-react';

import { observer } from 'mobx-react-lite';
import { session } from '@/entities/session/session.state';
import { View } from '@/features/view';
import { ServerStatusText } from '@/entities/server/ui/server-text';
import { MenuItem, RowMenu } from '@/shared/ui/moleculas/menu';
import { serversPageState } from './state/servers-page.state';

export const columns: ColumnDef<Server>[] = [
  {
    accessorKey: 'name',
    header: () => <div>Назва</div>,
    cell: ({ row }) => {
      return <div>{row.original.name}</div>;
    },
  },

  {
    accessorKey: 'status',
    header: () => <div>Статус</div>,
    cell: observer(({ row }) => {
      return (
        <div>
          <ServerStatusText status={row.original.status} />
        </div>
      );
    }),
  },

  {
    accessorKey: 'ip',
    header: () => <div>IP</div>,
    cell: observer(({ row }) => {
      return <div>{row.original.ip}</div>;
    }),
  },

  {
    accessorKey: 'port',
    header: () => <div>Порт</div>,
    cell: observer(({ row }) => {
      return <div>{row.original.port}</div>;
    }),
  },

  {
    accessorKey: 'actions',
    header: () => <div>Дії</div>,
    cell: observer(({ row }) => {
      if (session.user?.data?.id === row.original.id) {
        return null;
      }

      return (
        <RowMenu title={`Дії: ${row.original.name}`}>
          <MenuItem
            icon={<EditIcon />}
            onSelect={() => {
              serversPageState.manageServer.modal.open({
                server: row.original,
                mode: 'manage',
              });
            }}>
            Редагувати
          </MenuItem>

          <MenuItem
            icon={<TrashIcon />}
            danger
            onSelect={() => {
              serversPageState.manageServer.modal.open({
                server: row.original,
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
