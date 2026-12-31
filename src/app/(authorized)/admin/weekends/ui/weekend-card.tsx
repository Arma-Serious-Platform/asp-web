'use client';

import { FC } from 'react';
import { BellIcon, Repeat2Icon, Trash2Icon } from 'lucide-react';

import { formatWeekendDates, isUpcomingWeekend } from '@/entities/weekend/weekend-games';
import { Weekend } from '@/shared/sdk/types';
import { CARD_CLASS_NAME } from '@/shared/ui/design-system';
import { MenuItem, MenuSeparator, RowMenu } from '@/shared/ui/moleculas/menu';
import { cn } from '@/shared/utils/cn';
import { EditButton } from '../../ui/row-actions';
import { StatusDot } from '../../ui/status-dot';
import { weekendsPageState } from '../state/weekends-page.state';
import { WeekendGames } from './weekend-games';

/** Анонс: коли грають, чи опубліковано, які ігри й хто їх веде. */
export const WeekendCard: FC<{ weekend: Weekend }> = ({ weekend }) => {
  const { modal } = weekendsPageState.manageWeekend;
  const hasGames = Boolean(weekend.games?.length);

  return (
    <li
      className={cn(
        CARD_CLASS_NAME,
        'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 pr-3 pl-4 @min-[860px]:grid-cols-[12.5rem_minmax(0,1fr)_auto] @min-[860px]:py-2.5 @min-[860px]:pl-5 @min-[1180px]:grid-cols-[17rem_minmax(0,1fr)_auto]',
        !weekend.published && 'bg-amber-500/7.5',
      )}>
      <div className="min-w-0">
        <h2 className="text-[1.1875rem] leading-tight font-bold wrap-anywhere">{weekend.name}</h2>
        {hasGames && (
          <p
            className={cn(
              'mt-0.5 leading-snug',
              isUpcomingWeekend(weekend) ? 'font-semibold text-lime-300' : 'text-zinc-300',
            )}>
            {formatWeekendDates(weekend)}
          </p>
        )}
        <StatusDot tone={weekend.published ? 'success' : 'warning'} className="mt-0.5 text-[0.9375rem]">
          {weekend.published ? 'Опубліковано' : 'Не опубліковано'}
        </StatusDot>
        {weekend.description && (
          <p title={weekend.description} className="mt-0.5 line-clamp-1 text-[0.9375rem] wrap-anywhere text-zinc-400">
            {weekend.description}
          </p>
        )}
      </div>

      <WeekendGames
        weekend={weekend}
        className="col-span-full @min-[860px]:col-span-1 @min-[860px]:col-start-2 @min-[860px]:row-start-1"
      />

      <div className="col-start-2 row-start-1 flex gap-1.5 @min-[860px]:col-start-3">
        <EditButton name={weekend.name} onClick={() => modal.open({ weekend, mode: 'manage' })} />
        <RowMenu title={`Дії: ${weekend.name}`}>
          <MenuItem icon={<Repeat2Icon />} onSelect={() => modal.open({ weekend, mode: 'reverse' })}>
            Створити зворотній анонс
          </MenuItem>
          <MenuItem icon={<BellIcon />} onSelect={() => modal.open({ weekend, mode: 'announce' })}>
            Надіслати сповіщення
          </MenuItem>
          <MenuSeparator />
          <MenuItem icon={<Trash2Icon />} danger onSelect={() => modal.open({ weekend, mode: 'delete' })}>
            Видалити
          </MenuItem>
        </RowMenu>
      </div>
    </li>
  );
};
