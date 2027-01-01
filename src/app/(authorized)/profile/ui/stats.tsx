'use client';

import { CrosshairIcon, CrossIcon, FlagIcon, LoaderIcon, TriangleAlertIcon, UserPlusIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC, useEffect } from 'react';

import type { PlayerStatsResponse } from '@/shared/sdk/stats/stats.schemas';
import type { User } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';

import { formatNumber, formatPeriod, formatRatio, pluralize } from '../model/stats-format';
import type { UserStatsState } from '../state/user-stats.state';
import { EmptyState } from './profile-elements';
import {
  BLOCK_CLASS_NAME,
  getSideTheme,
  PANEL_CLASS_NAME,
  SideTheme,
  SOFT_BUTTON_CLASS_NAME,
} from '@/shared/ui/design-system';
import { StatsLists, StatsMissions, StatsRecord } from './stats-details';
import { StatsMonths } from './stats-months';
import { SteamConnectButton } from './steam-connect';

/** Пояснення, чому немає цифр. `null`, якщо вони є або ще завантажуються. */
export const getStatsFallback = (model: UserStatsState, isOwnProfile: boolean) => {
  if (model.steamNotConnected) {
    return {
      title: 'Steam не підключено',
      description: isOwnProfile
        ? 'Статистика прив’язана до вашого Steam-акаунта. Підключіть Steam, щоб бачити свої результати.'
        : 'Цей гравець ще не підключив Steam-акаунт, тому його статистика недоступна.',
    };
  }

  if (model.notFound) {
    return {
      title: 'Статистики поки немає',
      description: isOwnProfile
        ? 'Ми ще не знайшли жодної зіграної вами місії. Дані з’являться після участі в місії та обробки її реплею.'
        : 'Для цього гравця ще немає зіграних місій. Дані з’являться після участі в місії та обробки її реплею.',
    };
  }

  if (model.error) {
    return {
      title: 'Не вдалося завантажити статистику',
      description: 'Сервіс статистики тимчасово недоступний або сталася помилка. Спробуйте ще раз за кілька хвилин.',
    };
  }

  return null;
};

const VehicleIcon: FC<{ className?: string }> = ({ className }) => (
  <svg
    aria-hidden
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <path d="M3 15h18l-2 4H5zM5 15v-3h11v3M8 12V8h6v4M14 10h8" />
  </svg>
);

const Summary: FC<{ stats: PlayerStatsResponse; theme: SideTheme }> = ({ stats, theme }) => {
  const { player } = stats;
  const missions = stats.missions.length;
  const facts = [
    {
      icon: FlagIcon,
      value: formatNumber(missions),
      label: pluralize(missions, ['місія', 'місії', 'місій']),
      hint: formatPeriod(player.firstSeen, player.lastSeen),
    },
    {
      icon: CrosshairIcon,
      value: `${formatNumber(player.accuracy)}%`,
      label: 'влучність',
      // Після «із» завжди родовий відмінок: «1 із 21 пострілу», «1 із 22 пострілів».
      hint:
        player.shotsFired > 0
          ? `${formatNumber(player.hits)} із ${formatNumber(player.shotsFired)} ${pluralize(player.shotsFired, ['пострілу', 'пострілів', 'пострілів'])}`
          : 'ще без пострілів',
    },
    {
      icon: UserPlusIcon,
      value: formatNumber(player.killAssists),
      label: 'допомога у вбивстві',
      hint: `${formatRatio(player.killAssists, missions)} за місію`,
    },
    {
      icon: VehicleIcon,
      value: formatNumber(player.vehiclesDestroyed),
      label: 'знищено техніки',
      hint: `${formatRatio(player.vehiclesDestroyed, missions)} за місію`,
    },
    {
      icon: CrossIcon,
      value: formatNumber(player.medicalPoints),
      label: pluralize(player.medicalPoints, ['медичне очко', 'медичні очки', 'медичних очок']),
      hint: [
        `${formatNumber(player.treatments)} ${pluralize(player.treatments, ['лікування', 'лікування', 'лікувань'])}`,
        `${formatNumber(player.revives)} ${pluralize(player.revives, ['реанімація', 'реанімації', 'реанімацій'])}`,
      ].join(', '),
    },
    {
      icon: TriangleAlertIcon,
      value: formatNumber(player.teamKills),
      label: pluralize(player.teamKills, ['вбивство союзника', 'вбивства союзників', 'вбивств союзників']),
      // Сервіс статистики вже враховує вбивства союзників у kills.
      hint: `${formatRatio(player.teamKills * 100, player.kills)}% від усіх вбивств`,
    },
  ];

  return (
    <section
      className={cn(
        BLOCK_CLASS_NAME,
        'grid items-center gap-x-10 gap-y-3.5 lg:col-span-2 lg:grid-cols-[18.75rem_minmax(0,1fr)]',
      )}>
      <h2 className="sr-only">Підсумок</h2>
      <div>
        <p className="flex items-baseline gap-2.5">
          <b className="text-[4rem] leading-[0.95] font-extrabold tracking-tight sm:text-[3.5rem]">
            {formatNumber(player.kd)}
          </b>
          <span className="text-lg text-zinc-300">KD</span>
        </p>
        <div aria-hidden className="mt-3 mb-2 flex h-2 gap-0.5">
          {player.kills + player.deaths > 0 ? (
            <>
              <i className={cn('min-w-1 rounded', theme.bar)} style={{ flexGrow: player.kills }} />
              <i className="min-w-1 rounded bg-zinc-500" style={{ flexGrow: player.deaths }} />
            </>
          ) : (
            <i className="flex-1 rounded bg-white/10" />
          )}
        </div>
        <p className="flex justify-between text-zinc-300">
          <span>
            <b className="text-lg text-white">{formatNumber(player.kills)}</b>{' '}
            {pluralize(player.kills, ['вбивство', 'вбивства', 'вбивств'])}
          </span>
          <span>
            <b className="text-lg text-white">{formatNumber(player.deaths)}</b>{' '}
            {pluralize(player.deaths, ['смерть', 'смерті', 'смертей'])}
          </span>
        </p>
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-3.5 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-3">
        {facts.map(({ icon: Icon, value, label, hint }) => (
          <li key={label} className="flex gap-2 sm:gap-3">
            <Icon className={cn('mt-1 size-5.5 shrink-0 stroke-[1.8]', theme.text)} />
            <div className="min-w-0">
              <b className="block text-[1.625rem] leading-[1.1] font-extrabold tracking-tight sm:text-2xl">{value}</b>
              <span className="block leading-tight">{label}</span>
              <span className="mt-0.5 block text-sm leading-snug text-zinc-400">{hint}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export const Stats: FC<{
  model: UserStatsState;
  user: User;
  isOwnProfile: boolean;
}> = observer(({ model, user, isOwnProfile }) => {
  const hasSteam = !isOwnProfile || Boolean(user.steamId);

  useEffect(() => {
    void model.load(user.id, { hasSteam });
  }, [hasSteam, model, user.id]);

  const { stats } = model;
  const fallback = getStatsFallback(model, isOwnProfile);

  if (fallback) {
    return (
      <EmptyState {...fallback}>
        {model.steamNotConnected && isOwnProfile && <SteamConnectButton />}
        {model.error && (
          <Button variant="secondary" className={SOFT_BUTTON_CLASS_NAME} onClick={() => void model.load(user.id)}>
            Спробувати ще раз
          </Button>
        )}
      </EmptyState>
    );
  }

  if (!stats) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <LoaderIcon aria-label="Завантаження" className="size-8 animate-spin text-zinc-300" />
      </div>
    );
  }

  const theme = getSideTheme(user.squad?.side?.type);
  const hasLists = [stats.weapons, stats.victims, stats.killedBy].some(list => list.length > 0);
  const hasRecord = Boolean(stats.longestKill) || stats.squads.length > 0;

  return (
    <div className={cn(PANEL_CLASS_NAME, 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]')}>
      <Summary stats={stats} theme={theme} />
      {stats.trend.length > 0 && (
        <StatsMonths trend={stats.trend} theme={theme} className={cn(!hasRecord && 'lg:col-span-2')} />
      )}
      {hasRecord && (
        <StatsRecord stats={stats} theme={theme} className={cn(stats.trend.length === 0 && 'lg:col-span-2')} />
      )}
      {stats.missions.length > 0 && (
        <StatsMissions missions={stats.missions} className={cn(!hasLists && 'lg:col-span-2')} />
      )}
      {hasLists && (
        <StatsLists stats={stats} theme={theme} className={cn(stats.missions.length === 0 && 'lg:col-span-2')} />
      )}
    </div>
  );
});
