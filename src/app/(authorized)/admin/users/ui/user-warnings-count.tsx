'use client';

import { FC } from 'react';
import { TriangleAlertIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { User } from '@/shared/sdk/types';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { plural } from '@/shared/utils/plural';
import { getUserAdminActionsAvailability } from '../lib/admin-actions.lib';
import { UserAdminActionsState } from '../state/admin-actions.state';

/** Кількість попереджень. Відкриває історію покарань, якщо вона доступна тому, хто дивиться. */
export const UserWarningsCount: FC<{ user: User; model: UserAdminActionsState }> = observer(({ user, model }) => {
  const count = user._count?.warnings ?? 0;
  const word = plural(count, 'попередження', 'попередження', 'попереджень');
  const canOpenHistory = getUserAdminActionsAvailability(user).punishmentHistory;

  const className = cn(
    'inline-flex min-h-7.5 items-center gap-1.5 rounded-lg px-2.5 tabular-nums',
    count ? 'bg-amber-500/17 font-semibold text-amber-200' : '-ml-2.5 text-zinc-300',
  );
  const content = (
    <>
      {count > 0 && <TriangleAlertIcon aria-hidden className="size-4.25 shrink-0 text-amber-400" />}
      {count}
      <span className="@min-[860px]:hidden">{word}</span>
    </>
  );
  // Нуль у картці нічого не каже, тож його видно лише в колонці.
  const wideOnly = count ? undefined : '';

  if (!canOpenHistory) {
    return (
      <span data-wide-only={wideOnly} className={className}>
        {content}
      </span>
    );
  }

  return (
    <button
      type="button"
      data-wide-only={wideOnly}
      title="Історія покарань"
      aria-label={`${count} ${word}, відкрити історію покарань`}
      className={cn(
        className,
        FOCUS_RING_CLASS_NAME,
        'cursor-pointer transition-colors',
        count ? 'hover:bg-amber-500/30' : 'hover:bg-white/12 hover:text-white',
      )}
      onClick={() => model.punishmentHistoryState.visibility.open({ user })}>
      {content}
    </button>
  );
});
