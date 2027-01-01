import { ColumnDef } from '@tanstack/react-table';
import dayjs from 'dayjs';
import { CirclePauseIcon, CirclePlayIcon, KeyRoundIcon, Trash2Icon } from 'lucide-react';

import { getClientDomain } from '@/entities/sso/client-domain';
import { SSO_SCOPES, sortScopes } from '@/entities/sso/scopes';
import type { SsoAdminClient } from '@/shared/sdk/sso/sso.api';
import { MenuItem, MenuSeparator, RowMenu } from '@/shared/ui/moleculas/menu';
import { cn } from '@/shared/utils/cn';
import { EditButton } from '../ui/row-actions';
import { StatusDot } from '../ui/status-dot';
import { appsPageState } from './state/apps-page.state';

const shortClientId = (clientId: string) =>
  clientId.length > 14 ? `${clientId.slice(0, 8)}…${clientId.slice(-4)}` : clientId;

export const columns: ColumnDef<SsoAdminClient>[] = [
  {
    id: 'name',
    header: 'Назва',
    meta: { width: 'minmax(0,2fr)' },
    cell: ({ row }) => (
      <>
        <span className={cn('mr-2', row.original.disabled && 'text-zinc-400')}>{row.original.name}</span>
        <span
          className={cn(
            'inline-block rounded-md px-2 text-sm leading-5.5 font-semibold whitespace-nowrap',
            row.original.firstParty ? 'bg-lime-600/30 text-lime-200' : 'bg-white/12 text-zinc-300',
          )}>
          {row.original.firstParty ? 'Офіційний' : 'Сторонній'}
        </span>
        <span className="block text-[0.9375rem] font-normal text-zinc-400">
          {getClientDomain(row.original.redirectUris) ?? '—'}
        </span>
      </>
    ),
  },
  {
    id: 'clientId',
    header: 'Client ID',
    meta: { width: 'minmax(0,1.1fr)', label: 'Client ID' },
    cell: ({ row }) => (
      <code title={row.original.clientId} className="text-[0.9375rem] text-zinc-300">
        {shortClientId(row.original.clientId)}
      </code>
    ),
  },
  {
    id: 'allowedScopes',
    header: 'Доступи',
    meta: { width: 'minmax(0,1.3fr)', label: 'Доступи' },
    cell: ({ row }) =>
      sortScopes(row.original.allowedScopes)
        .map(scope => SSO_SCOPES[scope].short)
        .join(', ') || '—',
  },
  {
    id: 'disabled',
    header: 'Статус',
    meta: { width: 'minmax(0,0.8fr)' },
    cell: ({ row }) => (
      <StatusDot tone={row.original.disabled ? 'danger' : 'success'}>
        {row.original.disabled ? 'Вимкнено' : 'Активний'}
      </StatusDot>
    ),
  },
  {
    id: 'createdAt',
    header: 'Створено',
    meta: { width: 'minmax(0,1.1fr)', label: 'Створено' },
    cell: ({ row }) => (
      <>
        <span className="text-zinc-300">{dayjs(row.original.createdAt).format('DD.MM.YYYY HH:mm')}</span>
        {row.original.createdBy && <span className="text-zinc-400"> {row.original.createdBy.nickname}</span>}
      </>
    ),
  },
  {
    id: 'actions',
    meta: { width: '5.375rem' },
    cell: ({ row }) => {
      const app = row.original;
      const open = (mode: 'manage' | 'rotate' | 'toggle' | 'delete') => appsPageState.manage.modal.open({ app, mode });

      return (
        <>
          <EditButton name={app.name} onClick={() => open('manage')} />
          <RowMenu title={`Дії: ${app.name}`}>
            {app.confidential && (
              <MenuItem icon={<KeyRoundIcon />} onSelect={() => open('rotate')}>
                Згенерувати новий секрет
              </MenuItem>
            )}
            <MenuItem icon={app.disabled ? <CirclePlayIcon /> : <CirclePauseIcon />} onSelect={() => open('toggle')}>
              {app.disabled ? 'Увімкнути' : 'Вимкнути'}
            </MenuItem>
            <MenuSeparator />
            <MenuItem icon={<Trash2Icon />} danger onSelect={() => open('delete')}>
              Видалити
            </MenuItem>
          </RowMenu>
        </>
      );
    },
  },
];
