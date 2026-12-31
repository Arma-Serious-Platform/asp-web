import { ColumnDef } from '@tanstack/react-table';
import dayjs from 'dayjs';
import { observer } from 'mobx-react-lite';

import { UserAdminActionsMenu } from '@/app/(authorized)/admin/users';
import { UserModel } from '@/entities/user/user.model';
import { UserNicknameText, UserRoleText } from '@/entities/user/ui/user-text';
import { SideType, UserRole, UserStatus } from '@/shared/sdk/types';
import { StatusDot } from '../ui/status-dot';
import { usersPageState } from './state/users-page.state';
import { UserWarningsCount } from './ui/user-warnings-count';

const STATUS_TONES = {
  [UserStatus.ACTIVE]: 'success',
  [UserStatus.INVITED]: 'neutral',
  [UserStatus.BANNED]: 'danger',
} as const;

const UserStatusCell = observer(({ user }: { user: UserModel }) => {
  const { status, bannedUntil } = user.data;
  const banEnd = bannedUntil ? `до ${dayjs(bannedUntil).format('DD.MM.YYYY HH:mm')}` : 'назавжди';

  return (
    <StatusDot tone={STATUS_TONES[status as UserStatus]}>
      {UserModel.getStatusText(status as UserStatus)}
      {status === UserStatus.BANNED && ` ${banEnd}`}
    </StatusDot>
  );
});

export const STEAM_ID_COLUMN = 'steamId';

export const columns: ColumnDef<UserModel>[] = [
  {
    id: 'nickname',
    header: 'Позивний',
    meta: { width: 'minmax(0,1.15fr)' },
    cell: ({ row }) => (
      <UserNicknameText
        link
        user={row.original.data}
        sideType={(row.original.data.squad?.side as { type?: SideType } | undefined)?.type}
      />
    ),
  },
  {
    id: 'roles',
    header: 'Ролі',
    meta: { width: 'minmax(0,1.1fr)' },
    cell: ({ row }) => <UserRoleText roles={row.original.data.roles as UserRole[]} />,
  },
  {
    id: 'status',
    header: 'Статус',
    meta: { width: 'minmax(0,1.6fr)' },
    cell: ({ row }) => <UserStatusCell user={row.original} />,
  },
  {
    id: 'warnings',
    header: 'Попередження',
    meta: { width: '7.375rem' },
    cell: ({ row }) => <UserWarningsCount user={row.original.data} model={usersPageState.adminActions} />,
  },
  {
    id: STEAM_ID_COLUMN,
    header: 'Steam ID',
    meta: { width: '10.5rem', label: 'Steam ID' },
    cell: ({ row }) =>
      row.original.data.steamId ? (
        <span className="font-mono text-[0.9375rem] text-zinc-300">{row.original.data.steamId}</span>
      ) : (
        <span className="text-zinc-400">—</span>
      ),
  },
  {
    id: 'actions',
    meta: { width: '2.5rem' },
    cell: ({ row }) => <UserAdminActionsMenu user={row.original.data} model={usersPageState.adminActions} />,
  },
];
