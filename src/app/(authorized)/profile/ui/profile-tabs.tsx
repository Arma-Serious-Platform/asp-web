'use client';

import { FC } from 'react';

import { cn } from '@/shared/utils/cn';

import { ProfileTab } from '../model/profile-tab';

const OWN_TABS = [
  { id: ProfileTab.PROFILE, label: 'Огляд' },
  { id: ProfileTab.STATS, label: 'Статистика' },
  { id: ProfileTab.CHAT, label: 'Чат' },
  { id: ProfileTab.SQUAD, label: 'Мій загін' },
  { id: ProfileTab.SETTINGS, label: 'Налаштування' },
];

export const ProfileTabs: FC<{
  tab: ProfileTab;
  isOwnProfile: boolean;
  /** Запрошення або заявки, які чекають на відповідь. */
  squadCount: number;
  activeClassName: string;
  countClassName: string;
  onChange: (tab: ProfileTab) => void;
}> = ({ tab, isOwnProfile, squadCount, activeClassName, countClassName, onChange }) => {
  return (
    <div
      id="profile-tabs"
      role="tablist"
      aria-label="Розділи профілю"
      className={cn(
        'mt-2.5 flex scroll-mt-0 border-b border-white/10 sm:mt-3.5 sm:gap-6',
        isOwnProfile ? 'max-sm:justify-between' : 'max-sm:gap-6',
      )}>
      {(isOwnProfile ? OWN_TABS : OWN_TABS.slice(0, 2)).map(({ id, label }) => {
        const isActive = tab === id;

        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={`profile-tab-${id}`}
            aria-selected={isActive}
            aria-controls="profile-panel"
            onClick={() => onChange(id)}
            className={cn(
              'h-12 shrink-0 cursor-pointer border-b-3 text-[length:clamp(0.75rem,3.9vw,1.0625rem)] font-semibold sm:h-11.5 sm:text-base transition-colors outline-none focus-visible:ring-2 focus-visible:ring-lime-500 focus-visible:ring-inset',
              isActive ? cn('text-white', activeClassName) : 'border-transparent text-zinc-300 hover:text-white',
            )}>
            {label}
            {id === ProfileTab.SQUAD && squadCount > 0 && (
              <span className={cn('ml-1 sm:ml-1.5', countClassName)}>{squadCount}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};
