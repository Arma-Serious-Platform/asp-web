'use client';

import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { Switch } from '@/shared/ui/atoms/switch';
import { notificationsState } from '@/widgets/notifications';
import { ALL_NOTIFICATION_GROUPS, NOTIFICATION_GROUP_LABELS } from '@/entities/notification';
import { LoaderIcon } from 'lucide-react';

export const NotificationPreferences = observer(() => {
  useEffect(() => {
    void notificationsState.loadPreferences();
  }, []);

  const { preferences, preferencesPreloader } = notificationsState;

  if (preferencesPreloader.isLoading && preferences.length === 0) {
    return (
      <div className="flex items-center justify-center py-6 text-zinc-400">
        <LoaderIcon className="size-4 animate-spin" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-x-6 md:grid-cols-1 lg:grid-cols-2 lg:gap-x-8">
      {ALL_NOTIFICATION_GROUPS.map(group => {
        const pref = preferences.find(item => item.group === group);
        const enabled = pref?.enabled ?? true;

        return (
          <label
            key={group}
            className="flex min-h-11 sm:min-h-9 cursor-pointer items-center justify-between gap-3 leading-tight">
            <span>{NOTIFICATION_GROUP_LABELS[group]}</span>
            <Switch
              className="mr-1 scale-125"
              checked={enabled}
              onCheckedChange={checked => {
                void notificationsState.setPreferenceEnabled(group, checked);
              }}
            />
          </label>
        );
      })}
    </div>
  );
});
