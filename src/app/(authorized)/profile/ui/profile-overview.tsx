'use client';

import { observer } from 'mobx-react-lite';
import { FC, useEffect } from 'react';

import { User } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';

import { formatNumber } from '../model/stats-format';
import { UserProfileState } from '../state/user-profile.state';
import { ProfileMissions } from './profile-missions';
import { ProfileRestrictions } from './profile-restrictions';
import {
  BLOCK_CLASS_NAME,
  getSideTheme,
  HEADING_CLASS_NAME,
  PANEL_CLASS_NAME,
  SOFT_BUTTON_CLASS_NAME,
  TEXT_BUTTON_CLASS_NAME,
} from '@/shared/ui/design-system';
import { getStatsFallback } from './stats';
import { STEAM_WARNING, SteamConnectButton, SteamProfileLink } from './steam-connect';
import { UserHistorySection } from './user-history';

const ShortStats: FC<{ model: UserProfileState; user: User; onOpenStats: () => void }> = observer(
  ({ model, user, onOpenStats }) => {
    const { stats } = model.stats;
    const hasSteam = !model.isOwnProfile || Boolean(user.steamId);
    const fallback = getStatsFallback(model.stats, model.isOwnProfile);

    useEffect(() => {
      void model.stats.load(user.id, { silent: true, hasSteam });
    }, [hasSteam, model, user.id]);

    return (
      <section className={BLOCK_CLASS_NAME}>
        <h2 className={HEADING_CLASS_NAME}>У грі</h2>

        {stats ? (
          <>
            <dl className="mt-1.5 flex gap-7 sm:gap-10">
              {[
                { label: 'Місії', value: stats.missions.length },
                { label: 'KD', value: formatNumber(stats.player.kd) },
                { label: 'Влучність', value: `${formatNumber(stats.player.accuracy)}%` },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-zinc-300">{label}</dt>
                  <dd className="text-4xl leading-none font-extrabold tracking-tight tabular-nums sm:text-[2.125rem]">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              className={cn(TEXT_BUTTON_CLASS_NAME, getSideTheme(user.squad?.side?.type).text)}
              onClick={onOpenStats}>
              Уся статистика
            </button>
          </>
        ) : fallback ? (
          <>
            <p className="mt-1.5 max-w-xl text-zinc-300">{fallback.description}</p>
            {model.stats.error && (
              <Button
                variant="secondary"
                className={`${SOFT_BUTTON_CLASS_NAME} mt-3`}
                onClick={() => void model.stats.load(user.id, { silent: true })}>
                Спробувати ще раз
              </Button>
            )}
          </>
        ) : (
          <div aria-hidden className="mt-3 h-16 w-64 animate-pulse rounded-xl bg-white/10" />
        )}
      </section>
    );
  },
);

/** Ліворуч коротко про гру, праворуч історія, а над подіями те, що діє зараз. */
export const ProfileOverview: FC<{ model: UserProfileState; user: User; onOpenStats: () => void }> = observer(
  ({ model, user, onOpenStats }) => (
    <div className={PANEL_CLASS_NAME}>
      {model.isOwnProfile && !user.steamId && (
        <section className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl bg-yellow-400/13 px-4 py-3.5 sm:px-6 sm:py-4.5">
          <div>
            <h2 className={HEADING_CLASS_NAME}>Підключіть Steam, щоб грати</h2>
            <p className="text-zinc-300">{STEAM_WARNING}</p>
          </div>
          <SteamConnectButton className="max-sm:w-full" />
        </section>
      )}

      <div className="grid gap-2.5 sm:gap-3 md:grid-cols-2 md:items-start">
        <div className="flex min-w-0 flex-col gap-2.5 sm:gap-3">
          <ShortStats model={model} user={user} onOpenStats={onOpenStats} />
          <ProfileMissions model={model} user={user} />
          {model.canSeeOtherUserSteamId && (
            <section className={BLOCK_CLASS_NAME}>
              <h2 className={HEADING_CLASS_NAME}>Steam ID</h2>
              <p className="mt-1.5 text-zinc-300">
                {user.steamId ? <SteamProfileLink steamId={user.steamId} /> : 'Не підключено'}
              </p>
              <p className="text-zinc-400">Видно лише керівництву та серверним адміністраторам</p>
            </section>
          )}
        </div>

        <UserHistorySection
          key={user.id}
          model={model.history}
          current={<ProfileRestrictions model={model} user={user} />}
        />
      </div>
    </div>
  ),
);
