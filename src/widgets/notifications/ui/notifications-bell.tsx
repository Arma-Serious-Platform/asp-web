'use client';

import { useEffect } from 'react';
import { BellIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { session } from '@/entities/session/session.state';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { PopoverContent, PopoverRoot, PopoverTrigger } from '@/shared/ui/moleculas/popover';
import { cn } from '@/shared/utils/cn';
import { notificationsState } from '../state/notifications.state';
import { MarkAllAsReadButton, NotificationsPanel } from './notifications-panel';

export const NotificationsBell = observer(() => {
  const isAuthorized = session.isAuthorized;

  useEffect(() => {
    if (!isAuthorized) {
      notificationsState.disconnectRealtime();
      return;
    }

    void notificationsState.loadUnreadCount();
    notificationsState.connectRealtime();
  }, [isAuthorized]);

  const unread = notificationsState.unreadTotal;

  return (
    <PopoverRoot open={notificationsState.isOpen} onOpenChange={notificationsState.setOpen}>
      <PopoverTrigger
        aria-label={unread > 0 ? `Сповіщення, непрочитаних: ${unread}` : 'Сповіщення'}
        className={cn(
          FOCUS_RING_CLASS_NAME,
          'relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-[10px] text-zinc-200 transition-colors hover:bg-white/10 focus-visible:ring-inset data-[state=open]:bg-white/10',
        )}>
        <BellIcon aria-hidden className="size-5.5" />
        {unread > 0 && (
          <span className="absolute top-0.5 right-0.5 min-w-5 rounded-full bg-red-600 px-1.5 text-center text-[0.8125rem] leading-5 font-semibold text-white">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        title="Сповіщення"
        align="end"
        className="w-115 p-0"
        sheetClassName="h-[92dvh] max-h-[92dvh]"
        sheetAction={<MarkAllAsReadButton />}
        onOpenAutoFocus={event => {
          // Фокус на самому вікні, а не на першій кнопці.
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus({ preventScroll: true });
        }}>
        <NotificationsPanel />
      </PopoverContent>
    </PopoverRoot>
  );
});
