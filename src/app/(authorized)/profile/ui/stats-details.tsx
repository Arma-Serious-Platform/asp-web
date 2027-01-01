'use client';

import { ChevronDownIcon, CrosshairIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import Image from 'next/image';
import Link from 'next/link';
import { FC, useEffect, useState } from 'react';

import { squadsPageState } from '@/app/squads/state/squads-page.state';
import { ROUTES } from '@/shared/config/routes';
import type { PlayerStatsMission, PlayerStatsResponse } from '@/shared/sdk/stats/stats.schemas';
import { cn } from '@/shared/utils/cn';

import {
  formatDay,
  formatNumber,
  getMissionTitle,
  getSideTitle,
  getWorldTitle,
  parseWeapon,
  pluralize,
} from '../model/stats-format';
import {
  BLOCK_CLASS_NAME,
  CONTROL_HEIGHT_CLASS_NAME,
  HEADING_CLASS_NAME,
  SEGMENT_CLASS_NAME,
  SideTheme,
  TEXT_BUTTON_CLASS_NAME,
} from '@/shared/ui/design-system';

const LIST_PREVIEW_LIMIT = 6;
const MISSIONS_PREVIEW_LIMIT = 6;
const MISSIONS_STEP = 10;

type StatsBlockProps = { stats: PlayerStatsResponse; theme: SideTheme; className?: string };

const PlayedSquads: FC<{ squads: PlayerStatsResponse['squads'] }> = observer(({ squads }) => {
  const hasTags = squads.some(({ name }) => name);

  useEffect(() => {
    if (hasTags && squadsPageState.squads.data.length === 0) {
      void squadsPageState.squads.init().catch(console.error);
    }
  }, [hasTags]);

  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1">
      {squads.map(({ name, count }) => {
        const listed = name ? squadsPageState.squads.data.find(({ data }) => data.tag === name) : undefined;
        const logo = listed?.data.logo?.url;
        const missions = `${formatNumber(count)} ${pluralize(count, ['місія', 'місії', 'місій'])}`;

        return (
          <li key={name} className="flex min-h-7 items-center gap-2">
            {logo && (
              <Image
                src={logo}
                alt=""
                width={28}
                height={28}
                unoptimized={logo.startsWith('http:')}
                className="size-7 object-contain"
              />
            )}
            <span className="wrap-anywhere">
              {name ? (
                <>
                  {listed ? (
                    <Link href={ROUTES.squadById(listed.id)} className="font-bold hover:underline">
                      [{name}]
                    </Link>
                  ) : (
                    <b>[{name}]</b>
                  )}{' '}
                  {missions}
                </>
              ) : (
                `Без загону: ${missions}`
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
});

export const StatsRecord: FC<StatsBlockProps> = ({ stats: { longestKill, squads }, theme, className }) => {
  const weapon = longestKill && parseWeapon(longestKill.weapon);

  return (
    <section className={cn(BLOCK_CLASS_NAME, 'flex min-w-0 flex-col', className)}>
      {longestKill && weapon && (
        <>
          <h2 className={HEADING_CLASS_NAME}>Найдальше вбивство</h2>
          <p className="mt-1 text-[3.25rem] leading-none font-extrabold tracking-tight sm:text-[2.875rem]">
            {formatNumber(Math.round(longestKill.distance))}{' '}
            <span className="text-2xl font-semibold tracking-normal text-zinc-300">м</span>
          </p>
          <div aria-hidden className={cn('mt-3 mb-2.5 flex items-center', theme.text)}>
            <span className="size-2.5 rounded-full bg-current" />
            <span className="h-0.5 flex-1 bg-linear-to-r from-current to-current/25" />
            <CrosshairIcon className="size-7 stroke-[1.8]" />
          </div>
          <div className="leading-snug wrap-anywhere text-zinc-300">
            <p>
              <b className="font-semibold text-white">{weapon.name}</b> {weapon.ammo}
            </p>
            <p>
              Ціль:{' '}
              <b className="font-semibold text-white">
                {longestKill.victimSquad && `[${longestKill.victimSquad}] `}
                {longestKill.victim || 'невідомо'}
              </b>
              {longestKill.teamKill && ' (союзник)'}, {formatDay(longestKill.date)}
            </p>
          </div>
        </>
      )}
      {squads.length > 0 && (
        <div className={cn(longestKill && 'mt-auto pt-3.5')}>
          <h3 className={cn(longestKill ? 'mb-1 text-zinc-400' : cn(HEADING_CLASS_NAME, 'mb-2'))}>У складі загонів</h3>
          <PlayedSquads squads={squads} />
        </div>
      )}
    </section>
  );
};

const MISSION_COLUMNS: {
  key: 'kills' | 'deaths' | 'killAssists' | 'vehiclesDestroyed';
  label: string;
  isWide: boolean;
}[] = [
  { key: 'kills', label: 'Вбивства', isWide: false },
  { key: 'deaths', label: 'Смерті', isWide: false },
  { key: 'killAssists', label: 'Допомога', isWide: true },
  { key: 'vehiclesDestroyed', label: 'Техніка', isWide: true },
];

const MISSION_GRID_CLASS_NAME =
  'grid w-full grid-cols-[minmax(0,1fr)_3.625rem_3.625rem_1.25rem] items-center gap-x-1 sm:grid-cols-[minmax(0,1fr)_repeat(4,4.25rem)_1.25rem]';

const MissionRow: FC<{ mission: PlayerStatsMission }> = ({ mission }) => {
  const [isOpen, setIsOpen] = useState(false);
  const title = getMissionTitle(mission.name);
  const details = [
    ...MISSION_COLUMNS.filter(({ isWide }) => isWide).map(({ key, label }) => ({
      label,
      value: formatNumber(mission[key]),
      isPhoneOnly: true,
    })),
    { label: 'Постріли', value: formatNumber(mission.shotsFired) },
    { label: 'Влучання', value: formatNumber(mission.hits) },
    { label: 'Вбивства союзників', value: formatNumber(mission.teamKills) },
    { label: 'Лікування', value: formatNumber(mission.treatments) },
    { label: 'Реанімації', value: formatNumber(mission.revives) },
    { label: 'Медичні очки', value: formatNumber(mission.medicalPoints) },
    { label: 'Сторона', value: getSideTitle(mission.side) },
    { label: 'Загін', value: mission.squad ? `[${mission.squad}]` : 'Без загону' },
  ];

  return (
    <li className="border-t border-white/10">
      <button
        type="button"
        aria-expanded={isOpen}
        className={cn(
          MISSION_GRID_CLASS_NAME,
          'group/mission min-h-13 cursor-pointer rounded-md py-1.5 text-left sm:min-h-11 sm:py-1 outline-none focus-visible:ring-2 focus-visible:ring-lime-500',
        )}
        onClick={() => setIsOpen(value => !value)}>
        <span className="min-w-0 leading-snug">
          <span title={mission.name} className="block truncate font-semibold group-hover/mission:underline">
            {title}
          </span>
          <span className="block truncate text-sm text-zinc-400">
            {formatDay(mission.date, 'D MMMM')}, {getWorldTitle(mission.world)}
          </span>
        </span>
        {MISSION_COLUMNS.map(({ key, label, isWide }) => (
          <span
            key={key}
            className={cn(
              'text-right text-[1.0625rem] tabular-nums',
              mission[key] ? 'font-bold' : 'text-zinc-500',
              isWide && 'max-sm:hidden',
            )}>
            <span className="sr-only">{label}: </span>
            {formatNumber(mission[key])}
          </span>
        ))}
        <ChevronDownIcon
          className={cn('size-4 justify-self-end text-zinc-400 transition-transform', isOpen && 'rotate-180')}
        />
      </button>
      {isOpen && (
        <dl className="grid grid-cols-3 gap-x-4 gap-y-2 pt-1 pb-3 sm:grid-cols-4">
          {details.map(({ label, value, isPhoneOnly }: { label: string; value: string; isPhoneOnly?: boolean }) => (
            <div key={label} className={cn('flex flex-col-reverse justify-end', isPhoneOnly && 'sm:hidden')}>
              <dt className="text-sm leading-tight text-zinc-400">{label}</dt>
              <dd className="leading-snug font-semibold wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  );
};

export const StatsMissions: FC<{ missions: PlayerStatsMission[]; className?: string }> = ({ missions, className }) => {
  const [limit, setLimit] = useState(MISSIONS_PREVIEW_LIMIT);
  const left = missions.length - limit;

  return (
    <section className={cn(BLOCK_CLASS_NAME, 'flex min-w-0 flex-col', className)}>
      <h2 className={HEADING_CLASS_NAME}>Останні місії</h2>
      <div aria-hidden className={cn(MISSION_GRID_CLASS_NAME, 'mt-1.5 mb-1 text-sm text-zinc-400')}>
        <span />
        {MISSION_COLUMNS.map(({ key, label, isWide }) => (
          <span key={key} className={cn('text-right', isWide && 'max-sm:hidden')}>
            {label}
          </span>
        ))}
      </div>
      {/* На телефоні спочатку видно лише чотири місії. */}
      <ul className={cn(limit === MISSIONS_PREVIEW_LIMIT && 'max-sm:[&>li:nth-child(n+5)]:hidden')}>
        {missions.slice(0, limit).map(mission => (
          <MissionRow key={`${mission.missionId}-${mission.filename}`} mission={mission} />
        ))}
      </ul>
      {missions.length > MISSIONS_PREVIEW_LIMIT && (
        <button
          type="button"
          className={TEXT_BUTTON_CLASS_NAME}
          onClick={() => setLimit(left > 0 ? limit + MISSIONS_STEP : MISSIONS_PREVIEW_LIMIT)}>
          {left > 0 ? `Показати ще ${Math.min(MISSIONS_STEP, left)}` : 'Згорнути'}
        </button>
      )}
    </section>
  );
};

type ListKey = 'weapons' | 'victims' | 'killedBy';

const LISTS: { key: ListKey; label: string }[] = [
  { key: 'weapons', label: 'Зброя' },
  { key: 'victims', label: 'Кого вбиває' },
  { key: 'killedBy', label: 'Хто вбиває' },
];

export const StatsLists: FC<StatsBlockProps> = ({ stats, theme, className }) => {
  const [list, setList] = useState<ListKey>(() => LISTS.find(({ key }) => stats[key].length > 0)?.key ?? 'weapons');
  const [isExpanded, setIsExpanded] = useState(false);
  const items = stats[list];
  const max = Math.max(...items.map(({ count }) => count), 1);

  return (
    <section className={cn(BLOCK_CLASS_NAME, 'flex min-w-0 flex-col', className)}>
      <div role="group" aria-label="Список" className="-ml-2.5 flex flex-wrap gap-0.5">
        {LISTS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={list === key}
            className={cn(
              SEGMENT_CLASS_NAME,
              CONTROL_HEIGHT_CLASS_NAME,
              'px-2.5',
              list === key && cn('text-white', theme.active),
            )}
            onClick={() => setList(key)}>
            {label}
          </button>
        ))}
      </div>

      {items.length > 0 ? (
        <ol className="mt-2.5">
          {items.slice(0, isExpanded ? undefined : LIST_PREVIEW_LIMIT).map(({ name, count }, index) => {
            const { name: title, ammo } =
              list === 'weapons' ? parseWeapon(name) : { name: name || 'Невідомо', ammo: '' };

            return (
              <li key={`${index}-${name}`} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 py-1.25">
                <span title={ammo ? `${title}, ${ammo}` : title} className="truncate">
                  {title} {ammo && <span className="text-sm text-zinc-400">{ammo}</span>}
                </span>
                <b className="tabular-nums">{formatNumber(count)}</b>
                <i
                  aria-hidden
                  className={cn('col-span-2 mt-1 h-1 rounded-r-xs opacity-80', theme.bar)}
                  style={{ width: `${(count / max) * 100}%` }}
                />
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="mt-2.5 text-zinc-400">Поки порожньо</p>
      )}

      {items.length > LIST_PREVIEW_LIMIT && (
        <button
          type="button"
          aria-expanded={isExpanded}
          className={TEXT_BUTTON_CLASS_NAME}
          onClick={() => setIsExpanded(value => !value)}>
          {isExpanded ? 'Показати менше' : `Показати всі ${items.length}`}
        </button>
      )}
    </section>
  );
};
