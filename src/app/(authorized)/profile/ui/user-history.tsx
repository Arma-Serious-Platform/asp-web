'use client';

import { UserModel } from '@/entities/user/user.model';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { UserHistoryEvent, UserHistoryEventType, UserRole } from '@/shared/sdk/types';
import dayjs from 'dayjs';
import 'dayjs/locale/uk';
import {
  AlertTriangleIcon,
  BanIcon,
  ClipboardCheckIcon,
  LoaderIcon,
  LogOutIcon,
  PencilIcon,
  ScrollTextIcon,
  ShieldIcon,
  ShieldOffIcon,
  UserPlusIcon,
  UsersIcon,
} from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC, ReactNode, useState } from 'react';
import { UserHistoryState } from '../state/user-history.state';
import { cn } from '@/shared/utils/cn';
import { BLOCK_CLASS_NAME, HEADING_CLASS_NAME, TEXT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';

const HISTORY_PREVIEW_LIMIT = 4;

const historyTypeLabels: Record<UserHistoryEventType, string> = {
  [UserHistoryEventType.SIGN_UP]: 'Реєстрація',
  [UserHistoryEventType.SQUAD_JOIN]: 'Вступ до загону',
  [UserHistoryEventType.SQUAD_LEAVE]: 'Вихід із загону',
  [UserHistoryEventType.WARNING]: 'Попередження',
  [UserHistoryEventType.WARNING_REMOVED]: 'Попередження знято',
  [UserHistoryEventType.TEMP_BAN]: 'Тимчасовий бан',
  [UserHistoryEventType.PERMANENT_BAN]: 'Перманентний бан',
  [UserHistoryEventType.UNBAN]: 'Розбан',
  [UserHistoryEventType.NICKNAME_CHANGE]: 'Зміна нікнейму',
  [UserHistoryEventType.ROLE_CHANGE]: 'Зміна ролі',
  [UserHistoryEventType.REVIEWER_CHANGE]: 'Статус перевіряючого',
};

const historyTypeIcons: Record<UserHistoryEventType, FC<{ className?: string }>> = {
  [UserHistoryEventType.SIGN_UP]: UserPlusIcon,
  [UserHistoryEventType.SQUAD_JOIN]: UsersIcon,
  [UserHistoryEventType.SQUAD_LEAVE]: LogOutIcon,
  [UserHistoryEventType.WARNING]: AlertTriangleIcon,
  [UserHistoryEventType.WARNING_REMOVED]: ShieldOffIcon,
  [UserHistoryEventType.TEMP_BAN]: BanIcon,
  [UserHistoryEventType.PERMANENT_BAN]: BanIcon,
  [UserHistoryEventType.UNBAN]: ShieldOffIcon,
  [UserHistoryEventType.NICKNAME_CHANGE]: PencilIcon,
  [UserHistoryEventType.ROLE_CHANGE]: ShieldIcon,
  [UserHistoryEventType.REVIEWER_CHANGE]: ClipboardCheckIcon,
};

const historyTypeIconColors: Record<UserHistoryEventType, string> = {
  [UserHistoryEventType.SIGN_UP]: 'text-green-400',
  [UserHistoryEventType.SQUAD_JOIN]: 'text-blue-400',
  [UserHistoryEventType.SQUAD_LEAVE]: 'text-blue-400',
  [UserHistoryEventType.WARNING]: 'text-amber-400',
  [UserHistoryEventType.WARNING_REMOVED]: 'text-amber-400',
  [UserHistoryEventType.TEMP_BAN]: 'text-red-400',
  [UserHistoryEventType.PERMANENT_BAN]: 'text-red-400',
  [UserHistoryEventType.UNBAN]: 'text-red-400',
  [UserHistoryEventType.NICKNAME_CHANGE]: 'text-yellow-400',
  [UserHistoryEventType.ROLE_CHANGE]: 'text-yellow-400',
  [UserHistoryEventType.REVIEWER_CHANGE]: 'text-yellow-400',
};

const formatDate = (date?: string | null) => (date ? dayjs(date).format('DD.MM.YYYY HH:mm') : '—');
const formatTime = (date?: string | null) => (date ? dayjs(date).format('HH:mm') : '—');

const groupEventsByDate = (events: UserHistoryEvent[]) => {
  const groups: { key: string; label: string; events: UserHistoryEvent[] }[] = [];

  events.forEach(event => {
    const date = event.createdAt ? dayjs(event.createdAt) : null;
    const key = date?.isValid() ? date.format('YYYY-MM-DD') : 'unknown';
    const existingGroup = groups.find(group => group.key === key);

    if (existingGroup) {
      existingGroup.events.push(event);
      return;
    }

    groups.push({
      key,
      label: date?.isValid() ? date.locale('uk').format('D MMMM YYYY') : 'Дата невідома',
      events: [event],
    });
  });

  return groups;
};

const describeEvent = (event: UserHistoryEvent) => {
  const payload = event.payload ?? {};

  switch (event.type) {
    case UserHistoryEventType.SIGN_UP:
      return '';
    case UserHistoryEventType.SQUAD_JOIN:
      return payload.squadTag ? `Приєднався до [${payload.squadTag}]` : 'Приєднався до загону';
    case UserHistoryEventType.SQUAD_LEAVE:
      return payload.squadTag ? `Покинув [${payload.squadTag}]` : 'Покинув загін';
    case UserHistoryEventType.NICKNAME_CHANGE:
      return `${payload.oldNickname ?? '—'} → ${payload.newNickname ?? '—'}`;
    case UserHistoryEventType.ROLE_CHANGE: {
      const oldRoles = (payload.oldRoles ?? (payload.oldRole ? [payload.oldRole] : [])) as UserRole[];
      const newRoles = (payload.newRoles ?? (payload.newRole ? [payload.newRole] : [])) as UserRole[];
      return `${UserModel.getRoleText(oldRoles)} → ${UserModel.getRoleText(newRoles)}`;
    }
    case UserHistoryEventType.REVIEWER_CHANGE:
      return payload.newValue ? 'Призначено перевіряючим місій' : 'Знято статус перевіряючого місій';
    case UserHistoryEventType.TEMP_BAN:
      return [
        payload.reason,
        payload.bannedUntil ? `до ${formatDate(payload.bannedUntil)}` : null,
        payload.isMuted ? 'мут увімкнено' : null,
      ]
        .filter(Boolean)
        .join(' · ');
    case UserHistoryEventType.PERMANENT_BAN:
    case UserHistoryEventType.WARNING:
    case UserHistoryEventType.WARNING_REMOVED:
    case UserHistoryEventType.UNBAN:
      return payload.reason ?? null;
    default:
      return null;
  }
};

/** Рядок історії. Ним же показано те, що діє зараз, щоб усе стояло на одній лінії. */
export const HistoryRow: FC<{
  icon: FC<{ className?: string }>;
  iconClassName: string;
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  aside?: ReactNode;
}> = ({ icon: Icon, iconClassName, title, description, meta, aside }) => (
  <li className="flex gap-3.5 py-1.5 sm:py-1">
    <Icon className={cn('mt-0.5 size-5 shrink-0', iconClassName)} />
    <div className="min-w-0 flex-1">
      <p className="text-lg leading-snug font-semibold sm:text-[17px]">{title}</p>
      {description && <div className="leading-snug wrap-anywhere whitespace-pre-wrap text-zinc-300">{description}</div>}
      {meta && <p className="text-[15px] text-zinc-400">{meta}</p>}
    </div>
    {aside}
  </li>
);

const UserHistoryItem: FC<{ event: UserHistoryEvent }> = ({ event }) => {
  const description = describeEvent(event);

  return (
    <HistoryRow
      icon={historyTypeIcons[event.type] ?? ScrollTextIcon}
      iconClassName={historyTypeIconColors[event.type] ?? 'text-primary'}
      title={historyTypeLabels[event.type]}
      description={description}
      meta={
        event.actor?.nickname && (
          <>
            <span className="sr-only">Автор: </span>
            <UserNicknameText
              user={event.actor}
              tag={event.actor.squad?.tag}
              sideType={event.actor.squad?.side?.type}
              className="font-semibold"
            />
          </>
        )
      }
      aside={
        <time className="shrink-0 text-[15px] text-zinc-400 tabular-nums" dateTime={event.createdAt ?? undefined}>
          {formatTime(event.createdAt)}
        </time>
      }
    />
  );
};

/** `current` — те, що діє зараз: стоїть угорі, над подіями. */
export const UserHistorySection: FC<{ model: UserHistoryState; current?: ReactNode }> = observer(
  ({ model, current }) => {
    const [expanded, setExpanded] = useState(false);

    const visibleEvents = expanded ? model.events : model.events.slice(0, HISTORY_PREVIEW_LIMIT);
    const canToggle = model.events.length > HISTORY_PREVIEW_LIMIT;

    return (
      <section className={BLOCK_CLASS_NAME}>
        <h2 className={HEADING_CLASS_NAME}>Історія</h2>
        {current}

        {model.events.length === 0 ? (
          <p className="mt-1.5 flex items-center gap-2 text-zinc-400">
            {model.loader.isLoading ? (
              <>
                <LoaderIcon className="size-4 animate-spin" />
                Завантаження…
              </>
            ) : (
              'Подій поки немає'
            )}
          </p>
        ) : (
          <>
            <ol className="mt-1 flex flex-col gap-2">
              {groupEventsByDate(visibleEvents).map(group => (
                <li key={group.key}>
                  <h3 className="text-zinc-400">{group.label}</h3>
                  <ul>
                    {group.events.map(event => (
                      <UserHistoryItem key={event.id} event={event} />
                    ))}
                  </ul>
                </li>
              ))}
            </ol>

            {canToggle && (
              <button
                type="button"
                aria-expanded={expanded}
                className={TEXT_BUTTON_CLASS_NAME}
                onClick={() => setExpanded(value => !value)}>
                {expanded ? 'Показати менше' : `Показати ще ${model.events.length - HISTORY_PREVIEW_LIMIT}`}
              </button>
            )}
          </>
        )}
      </section>
    );
  },
);
