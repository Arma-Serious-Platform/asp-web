'use client';

import { FC } from 'react';
import dayjs from 'dayjs';
import { observer } from 'mobx-react-lite';
import { useRouter } from 'next/navigation';

import {
  ALL_NOTIFICATION_GROUPS,
  NOTIFICATION_GROUP_LABELS,
  NOTIFICATION_TYPE_LABELS,
  getNotificationDescription,
  getNotificationHref,
} from '@/entities/notification';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import type { Notification } from '@/shared/sdk/notifications/notifications.schemas';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { useIsSheet } from '@/shared/ui/moleculas/popover';
import { cn } from '@/shared/utils/cn';
import { notificationsState, type NotificationFilter } from '../state/notifications.state';

const TEXT_BUTTON_CLASS_NAME = cn(
  FOCUS_RING_CLASS_NAME,
  'shrink-0 cursor-pointer rounded-lg px-2.5 text-[0.9375rem] font-semibold text-lime-400 transition-colors hover:bg-white/10 focus-visible:ring-inset',
);

const FILTERS: { key: NotificationFilter; label: string }[] = [
  { key: 'ALL', label: 'Усі' },
  ...ALL_NOTIFICATION_GROUPS.map(group => ({ key: group, label: NOTIFICATION_GROUP_LABELS[group] })),
];

export const MarkAllAsReadButton = observer(() => (
  <button
    type="button"
    className={cn(TEXT_BUTTON_CLASS_NAME, 'h-9 disabled:invisible in-data-sheet:h-11')}
    disabled={!notificationsState.unreadInFilter}
    onClick={() => void notificationsState.markAllAsRead()}>
    Прочитати всі
  </button>
));

const NotificationFilters = observer(() => (
  <div role="group" aria-label="Група сповіщень" className="flex flex-wrap gap-1 px-3 pt-1 pb-2.5">
    {FILTERS.map(({ key, label }) => {
      const unread = key === 'ALL' ? notificationsState.unreadTotal : notificationsState.unreadByGroup[key];

      return (
        <button
          key={key}
          type="button"
          aria-pressed={notificationsState.filter === key}
          className={cn(
            FOCUS_RING_CLASS_NAME,
            'h-8.5 cursor-pointer rounded-lg px-2.5 text-[0.9375rem] font-semibold text-zinc-300 transition-colors hover:bg-white/8 hover:text-white focus-visible:ring-inset aria-pressed:bg-white/18 aria-pressed:text-white in-data-sheet:h-10',
          )}
          onClick={() => notificationsState.setFilter(key)}>
          {label}
          {unread > 0 && <span className="ml-1.5 text-lime-400">{unread}</span>}
        </button>
      );
    })}
  </div>
));

const NotificationRow: FC<{ notification: Notification }> = ({ notification }) => {
  const router = useRouter();
  const title = NOTIFICATION_TYPE_LABELS[notification.type];
  const description = getNotificationDescription(notification);
  const isUnread = !notification.readAt;

  const handleOpen = () => {
    const href = getNotificationHref(notification);

    if (isUnread) void notificationsState.markAsRead(notification.id);
    notificationsState.setOpen(false);
    if (href) router.push(href);
  };

  return (
    <li
      className={cn(
        'flex rounded-[10px] transition-colors',
        isUnread ? 'bg-lime-600/17 hover:bg-lime-600/28' : 'hover:bg-white/8',
      )}>
      <button
        type="button"
        className={cn(
          FOCUS_RING_CLASS_NAME,
          'min-w-0 flex-1 cursor-pointer rounded-[10px] pt-2 pb-2.5 pl-3.5 text-left text-base leading-tight focus-visible:ring-inset',
          isUnread ? 'pr-1' : 'pr-3.5',
        )}
        onClick={handleOpen}>
        <span className={cn('block', isUnread && 'font-semibold')}>
          {title}
          {isUnread && <span className="sr-only">, непрочитане</span>}
        </span>
        {description && (
          <span className="mt-0.5 line-clamp-2 text-[0.9375rem] leading-snug text-zinc-300 wrap-anywhere">
            {description}
          </span>
        )}
        <span className="mt-0.5 block text-sm leading-snug text-zinc-400">
          {dayjs(notification.createdAt).format('DD.MM HH:mm')}
          {notification.actor && (
            <>
              , від <UserNicknameText user={notification.actor} link={false} className="[&_span]:text-inherit!" />
            </>
          )}
        </span>
      </button>
      {isUnread && (
        <button
          type="button"
          aria-label={`Прочитати: ${title}`}
          className={cn(TEXT_BUTTON_CLASS_NAME, 'mr-1 h-10 self-center in-data-sheet:h-11')}
          onClick={() => void notificationsState.markAsRead(notification.id)}>
          Прочитати
        </button>
      )}
    </li>
  );
};

const NotificationList = observer(() => {
  const { items, filter, listPreloader } = notificationsState;

  if (items.length > 0) {
    return (
      <ul className="grid gap-0.5">
        {items.map(notification => (
          <NotificationRow key={notification.id} notification={notification} />
        ))}
      </ul>
    );
  }

  if (listPreloader.isLoading) {
    return (
      <div role="status" aria-label="Завантаження" className="grid gap-0.5">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-16 animate-pulse rounded-[10px] bg-white/6" />
        ))}
      </div>
    );
  }

  return (
    <div className="px-4 py-9 text-center text-zinc-300">
      <strong className="block text-lg text-white">Сповіщень немає</strong>
      {filter === 'ALL' ? 'Тут з’являться повідомлення, запити й анонси' : 'У цій групі поки порожньо'}
    </div>
  );
});

/** Вміст вікна сповіщень. На телефоні заголовок і «Прочитати всі» показує сама панель. */
export const NotificationsPanel: FC = () => {
  const isSheet = useIsSheet();

  return (
    <>
      <div className="sticky top-0 z-10 border-b border-white/10 bg-[#262a29]">
        {!isSheet && (
          <div className="flex items-center justify-between gap-2.5 pt-3 pr-2.5 pb-1 pl-4.5">
            <h2 className="text-[1.3125rem] leading-tight font-bold">Сповіщення</h2>
            <MarkAllAsReadButton />
          </div>
        )}
        <NotificationFilters />
      </div>
      <div className="p-1.5">
        <NotificationList />
      </div>
    </>
  );
};
