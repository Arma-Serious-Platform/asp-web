'use client';

import { KeyboardEvent, useMemo, useState } from 'react';
import { CheckIcon, XIcon } from 'lucide-react';

import type { User } from '@/shared/sdk/types';
import { Input } from '@/shared/ui/atoms/input';
import { SCROLL_CLASS_NAME } from '@/shared/ui/design-system/popup';
import { cn } from '@/shared/utils/cn';

type PlayerPickerProps = {
  users: User[];
  /** Підпис списку для читалки екрана. */
  label: string;
  searchPlaceholder?: string;
  /** Рядок під позивним, наприклад роль у загоні. */
  getNote?: (user: User) => string | undefined;
  isLoading?: boolean;
  disabled?: boolean;
} & (
  | { multiple?: false; value: string | null; onChange: (userId: string) => void }
  | { multiple: true; value: string[]; onChange: (userIds: string[]) => void }
);

/** Вибір гравця або кількох гравців зі списку з пошуком. */
export const PlayerPicker = (props: PlayerPickerProps) => {
  const { users, label, searchPlaceholder = 'Позивний гравця', getNote, isLoading, disabled } = props;
  const [search, setSearch] = useState('');

  const selectedIds = props.multiple ? props.value : props.value ? [props.value] : [];
  const query = search.trim().toLowerCase();
  const visibleUsers = useMemo(
    () => (query ? users.filter(user => user.nickname?.toLowerCase().includes(query)) : users),
    [users, query],
  );

  const handleSelect = (userId: string) => {
    if (props.multiple !== true) return props.onChange(userId);

    props.onChange(props.value.includes(userId) ? props.value.filter(id => id !== userId) : [...props.value, userId]);
  };

  // Tab веде лише на один рядок, далі ходять стрілками.
  const focusableId = (visibleUsers.find(user => selectedIds.includes(user.id)) ?? visibleUsers[0])?.id;

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step || !visibleUsers.length) return;

    event.preventDefault();
    const rows = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-player]')];
    const index = rows.indexOf(document.activeElement as HTMLButtonElement);
    const next = (index + step + rows.length) % rows.length;
    rows[next]?.focus();
    if (props.multiple !== true && visibleUsers[next]) props.onChange(visibleUsers[next].id);
  };

  return (
    <div className="grid min-h-0 grid-cols-[minmax(0,1fr)] gap-2">
      <Input
        searchIcon
        type="search"
        aria-label={searchPlaceholder}
        placeholder={searchPlaceholder}
        autoComplete="off"
        value={search}
        disabled={disabled}
        onChange={event => setSearch(event.target.value)}
        onKeyDown={event => {
          // Enter у пошуку не надсилає форму: обраним ще може бути попередній гравець.
          if (event.key === 'Enter') event.preventDefault();
        }}
      />
      {props.multiple && selectedIds.length > 0 && (
        <ul aria-label="Обрані гравці" className={cn('flex max-h-24 flex-wrap gap-1.5', SCROLL_CLASS_NAME)}>
          {users
            .filter(user => selectedIds.includes(user.id))
            .map(user => (
              <li key={user.id} className="max-w-full">
                <button
                  type="button"
                  aria-label={`Прибрати: ${user.nickname}`}
                  disabled={disabled}
                  className="flex min-h-9 max-w-full cursor-pointer items-center gap-2 rounded-lg bg-white/10 pr-2.5 pl-1.5 transition-colors outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-inset"
                  onClick={() => handleSelect(user.id)}>
                  <img
                    src={user.avatar?.url || '/images/avatar.jpg'}
                    alt=""
                    className="size-6 rounded-md object-cover"
                  />
                  <span className="min-w-0 truncate">{user.nickname}</span>
                  <XIcon aria-hidden className="size-4 shrink-0 text-zinc-300" />
                </button>
              </li>
            ))}
        </ul>
      )}
      <div
        role={props.multiple ? 'group' : 'radiogroup'}
        aria-label={label}
        aria-busy={isLoading}
        className={cn('-mx-2 h-62 max-h-[40dvh]', SCROLL_CLASS_NAME)}
        onKeyDown={handleKeyDown}>
        {isLoading ? (
          <div role="status" aria-label="Завантаження гравців" className="px-2">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="flex min-h-13.5 animate-pulse items-center gap-3">
                <span className="size-11 rounded-[10px] bg-white/10" />
                <span className="h-4 w-2/5 rounded bg-white/10" />
              </div>
            ))}
          </div>
        ) : (
          visibleUsers.map(user => {
            const isSelected = selectedIds.includes(user.id);
            const note = getNote?.(user);

            return (
              <button
                key={user.id}
                type="button"
                data-player=""
                role={props.multiple ? 'checkbox' : 'radio'}
                aria-checked={isSelected}
                tabIndex={user.id === focusableId ? 0 : -1}
                disabled={disabled}
                className={cn(
                  // Рядки поза екраном не малюються: гравців бувають сотні.
                  'flex min-h-13.5 w-full cursor-pointer items-center gap-3 rounded-[10px] px-2 py-1 text-left leading-tight transition-colors outline-none [contain-intrinsic-block-size:auto_3.375rem] [content-visibility:auto] focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-inset',
                  isSelected ? 'bg-lime-700/50' : 'hover:bg-white/8',
                )}
                onClick={() => handleSelect(user.id)}>
                <img
                  src={user.avatar?.url || '/images/avatar.jpg'}
                  alt=""
                  loading="lazy"
                  className="size-11 shrink-0 rounded-[10px] object-cover"
                />
                <span className="min-w-0 flex-1">
                  <strong className="block font-semibold wrap-anywhere">{user.nickname || user.id}</strong>
                  {note && <span className="block text-[0.9375rem] text-zinc-300">{note}</span>}
                </span>
                {Boolean(user.specializations?.length) && (
                  <span className="flex max-w-2/5 shrink-0 flex-wrap justify-end gap-1.5">
                    {user.specializations.map(
                      ({ id, name, icon }) =>
                        icon?.url && <img key={id} src={icon.url} alt={name} title={name} className="size-5.5" />,
                    )}
                  </span>
                )}
                {isSelected && <CheckIcon aria-hidden className="size-5.5 shrink-0" />}
              </button>
            );
          })
        )}
        {!isLoading && visibleUsers.length === 0 && (
          <p role="status" className="px-4 py-9 text-center text-zinc-300">
            <strong className="block text-lg text-white">Нікого не знайдено</strong>
            {query ? `За запитом «${search.trim()}»` : 'Список порожній'}
          </p>
        )}
      </div>
    </div>
  );
};
