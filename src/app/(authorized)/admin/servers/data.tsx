import { ColumnDef } from '@tanstack/react-table';

import { Server, ServerStatus } from '@/shared/sdk/types';
import { DeleteButton, EditButton } from '../ui/row-actions';
import { StatusDot } from '../ui/status-dot';
import { serversPageState } from './state/servers-page.state';

export const columns: ColumnDef<Server>[] = [
  {
    id: 'name',
    header: 'Назва',
    meta: { width: 'minmax(0,1.4fr)' },
    cell: ({ row }) => row.original.name,
  },
  {
    id: 'status',
    header: 'Статус',
    cell: ({ row }) => {
      const isActive = row.original.status === ServerStatus.ACTIVE;

      return <StatusDot tone={isActive ? 'success' : 'danger'}>{isActive ? 'Активний' : 'Не активний'}</StatusDot>;
    },
  },
  {
    id: 'ip',
    header: 'IP',
    meta: { label: 'IP' },
    cell: ({ row }) => <span className="font-mono text-[0.9375rem] text-zinc-300">{row.original.ip}</span>,
  },
  {
    id: 'port',
    header: 'Порт',
    meta: { width: '6.875rem', label: 'Порт' },
    cell: ({ row }) => <span className="font-mono text-[0.9375rem] text-zinc-300">{row.original.port}</span>,
  },
  {
    id: 'actions',
    meta: { width: '5.375rem' },
    cell: ({ row }) => {
      const server = row.original;
      const { modal } = serversPageState.manageServer;

      return (
        <>
          <EditButton name={server.name} onClick={() => modal.open({ server, mode: 'manage' })} />
          <DeleteButton name={server.name} onClick={() => modal.open({ server, mode: 'delete' })} />
        </>
      );
    },
  },
];
