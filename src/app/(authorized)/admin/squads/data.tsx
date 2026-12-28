import { ColumnDef } from '@tanstack/react-table';
import { UsersIcon } from 'lucide-react';

import { MissionModel } from '@/entities/mission/mission.model';
import { SquadModel } from '@/entities/squad/squad.model';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { AdminImage } from '../ui/admin-image';
import { DeleteButton, EditButton } from '../ui/row-actions';
import { squadsPageState } from './state/squads-page.state';

export const columns: ColumnDef<SquadModel>[] = [
  {
    id: 'name',
    header: 'Назва',
    meta: { width: 'minmax(0,2fr)' },
    cell: ({ row }) => (
      <span className="flex items-center gap-3">
        <AdminImage url={row.original.data.logo?.url} icon={UsersIcon} />
        <span className="min-w-0">
          {row.original.data.name}
          <span className="block text-[0.9375rem] font-normal text-zinc-400">Тег: {row.original.data.tag}</span>
        </span>
      </span>
    ),
  },
  {
    id: 'leader',
    header: 'Лідер',
    meta: { width: 'minmax(0,1.2fr)', label: 'Лідер' },
    cell: ({ row }) =>
      row.original.data.leader ? (
        <UserNicknameText
          className="font-semibold"
          user={row.original.data.leader}
          tag={row.original.data.tag}
          sideType={row.original.data.side?.type}
        />
      ) : (
        <span className="text-zinc-400">—</span>
      ),
  },
  {
    id: 'members',
    header: 'Учасників',
    meta: { width: '6.25rem', label: 'Учасників' },
    cell: ({ row }) => <span className="tabular-nums">{row.original.data._count?.members ?? 0}</span>,
  },
  {
    id: 'side',
    header: 'Сторона',
    meta: { width: 'minmax(0,1fr)', label: 'Сторона' },
    cell: ({ row }) => (
      <span className={MissionModel.resolveMissionSideColor(row.original.data.side?.type).text}>
        {row.original.data.side?.name ?? '—'}
      </span>
    ),
  },
  {
    id: 'server',
    header: 'Сервер',
    meta: { width: 'minmax(0,0.9fr)', label: 'Сервер' },
    cell: ({ row }) => row.original.data.side?.server?.name ?? '—',
  },
  {
    id: 'actions',
    meta: { width: '5.375rem' },
    cell: ({ row }) => {
      const squad = row.original.data;

      return (
        <>
          <EditButton
            name={squad.name}
            onClick={() => squadsPageState.manageSquad.modal.open({ mode: 'manage', squad })}
          />
          <DeleteButton
            name={squad.name}
            onClick={() => squadsPageState.manageSquad.modal.open({ mode: 'delete', squad })}
          />
        </>
      );
    },
  },
];
