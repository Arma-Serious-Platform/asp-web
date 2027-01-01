import { ColumnDef } from '@tanstack/react-table';
import { SendIcon } from 'lucide-react';

import { BOT_NOTIFICATION_TYPE_LABELS } from '@/entities/bot-notification';
import { State } from '@/shared/sdk/api-model';
import { BotNotification } from '@/shared/sdk/bot-notifications/bot-notifications.schemas';
import { Button } from '@/shared/ui/atoms/button';
import { DeleteButton, EditButton, RowButton } from '../ui/row-actions';
import { StatusDot } from '../ui/status-dot';
import { botsPageState } from './state/bots-page.state';

type Access = {
  canManage: boolean;
  canSend: boolean;
};

const BotActions = ({ bot, canManage, canSend }: Access & { bot: BotNotification }) => {
  const open = (mode: 'send' | 'manage' | 'delete') => botsPageState.manage.modal.open({ bot, mode });
  const hasMessage = canSend && bot.type === 'MANUAL';

  if (!canManage) {
    return (
      hasMessage && (
        <Button size="md" aria-label={`Створити повідомлення: ${bot.name}`} onClick={() => open('send')}>
          <SendIcon />
          Створити повідомлення
        </Button>
      )
    );
  }

  return (
    <>
      {hasMessage && (
        <RowButton
          label="Створити повідомлення"
          name={bot.name}
          icon={<SendIcon className="size-4.5" />}
          onClick={() => open('send')}
        />
      )}
      <EditButton name={bot.name} onClick={() => open('manage')} />
      <DeleteButton name={bot.name} onClick={() => open('delete')} />
    </>
  );
};

export const getColumns = (access: Access): ColumnDef<BotNotification>[] => [
  {
    id: 'name',
    header: 'Назва',
    meta: { width: 'minmax(0,1.7fr)' },
    cell: ({ row }) => row.original.name,
  },
  {
    id: 'type',
    header: 'Тип',
    meta: { width: 'minmax(0,1.2fr)' },
    cell: ({ row }) => BOT_NOTIFICATION_TYPE_LABELS[row.original.type],
  },
  {
    id: 'status',
    header: 'Статус',
    meta: { width: 'minmax(0,0.8fr)' },
    cell: ({ row }) => {
      const isActive = row.original.status === State.ACTIVE;

      return <StatusDot tone={isActive ? 'success' : 'neutral'}>{isActive ? 'Увімкнено' : 'Вимкнено'}</StatusDot>;
    },
  },
  {
    id: 'channels',
    header: 'Канали',
    meta: { width: 'minmax(0,1.1fr)', label: 'Канали' },
    cell: ({ row }) =>
      [row.original.hasTelegram && 'Telegram', row.original.hasDiscord && 'Discord'].filter(Boolean).join(', ') || '—',
  },
  {
    id: 'url',
    header: 'URL',
    meta: { width: 'minmax(0,1.4fr)', label: 'URL' },
    cell: ({ row }) =>
      row.original.url ? (
        <span title={row.original.url} className="text-zinc-300 @min-[860px]:block @min-[860px]:truncate">
          {row.original.url}
        </span>
      ) : (
        <span className="text-zinc-400">—</span>
      ),
  },
  {
    id: 'actions',
    meta: { width: access.canManage ? '8.25rem' : '14.125rem' },
    cell: ({ row }) => <BotActions bot={row.original} {...access} />,
  },
];
