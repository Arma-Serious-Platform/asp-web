'use client';

import dayjs from 'dayjs';
import {
  CalendarIcon,
  ClockIcon,
  CloudSunIcon,
  DownloadIcon,
  EyeIcon,
  LandmarkIcon,
  LinkIcon,
  MapIcon,
  TagIcon,
  UserRoundCogIcon,
  UsersIcon,
} from 'lucide-react';
import { observer } from 'mobx-react-lite';
import Link from 'next/link';
import { FC, KeyboardEvent, ReactNode, useId } from 'react';
import toast from 'react-hot-toast';

import { getMessageText, MessageContent } from '@/entities/comment/lexical-message';
import { MissionAuthorsText } from '@/entities/mission/mission-authors-text';
import { getMissionGear } from '@/entities/mission/mission-gear';
import { formatSlotsWord } from '@/entities/mission/mission-slots';
import { MissionModel } from '@/entities/mission/mission.model';
import { session } from '@/entities/session/session.state';
import { isMySide } from '@/entities/side/my-side';
import { getRotationTheme } from '@/entities/side/rotation-theme';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { MissionCover } from '@/entities/weekend/ui/game-tile';
import { formatGameDay, GameSide, getGameName, getGameSides } from '@/entities/weekend/weekend-games';
import { ROUTES } from '@/shared/config/routes';
import { Game, Mission } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import {
  BLOCK_CLASS_NAME,
  CARD_CLASS_NAME,
  FOCUS_RING_CLASS_NAME,
  getSideTheme,
  SEGMENT_CLASS_NAME,
  SEGMENT_GROUP_CLASS_NAME,
} from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { FACTION_TEXT_CLASS_NAME, FactionView, GameFactions, getFactionGridClassName } from './game-factions';

const LONG_NAME_LENGTH = 40;
const TAG_CLASS_NAME = 'rounded-md bg-white/8 px-2 py-0.5 text-sm font-semibold';

export type GameTab = FactionView | 'about';

const Fact: FC<{ icon: ReactNode; label: string; children: ReactNode }> = ({ icon, label, children }) => (
  <div className="flex min-w-0 items-start gap-2.5">
    <span aria-hidden className="mt-0.5 shrink-0 text-lime-400 [&>svg]:size-5">
      {icon}
    </span>
    <div className="min-w-0">
      <dt className="text-sm leading-tight text-zinc-400">{label}</dt>
      <dd className="leading-snug font-semibold wrap-anywhere">{children}</dd>
    </div>
  </div>
);

const GameActions: FC<{ game: Game; weekendId: string }> = observer(({ game, weekendId }) => {
  const file = game.missionVersion.file;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${ROUTES.weekendByAnchor(weekendId, game.id)}`);
      toast.success('Посилання на гру скопійовано');
    } catch {
      toast.error('Не вдалося скопіювати посилання');
    }
  };

  const links = [
    game.planId ? (
      <Link key="hq" href={ROUTES.hq.planById(game.planId)}>
        <LandmarkIcon aria-hidden />
        Штаб
      </Link>
    ) : null,
    session.isAuthorized ? (
      <Link key="mission" href={ROUTES.missions.id(game.missionId)}>
        <EyeIcon aria-hidden />
        Переглянути
      </Link>
    ) : null,
    file?.url ? (
      <a key="file" href={file.url} download={file.filename ?? true}>
        <DownloadIcon aria-hidden />
        Завантажити
      </a>
    ) : null,
    file?.url ? (
      <a key="apmo" href={ROUTES.apmo(file.url)} target="_blank" rel="noopener noreferrer">
        <MapIcon aria-hidden />
        Відкрити в APMO
      </a>
    ) : null,
  ].filter(link => link !== null);

  return (
    <div className="grid content-center gap-2 border-white/10 max-xl:grid-cols-[repeat(auto-fit,minmax(min(8.75rem,100%),1fr))] max-xl:border-t max-xl:pt-3.5 max-sm:[&>:last-child:nth-child(odd)]:col-span-full md:max-xl:col-span-full xl:border-l xl:pr-2 xl:pl-7">
      {links.map((link, index) => (
        <Button key={link.key} asChild size="md" variant={index === 0 ? 'default' : 'soft'} className="min-w-0 px-2">
          {link}
        </Button>
      ))}
      <Button type="button" size="md" variant="soft" className="min-w-0 px-2" onClick={share}>
        <LinkIcon aria-hidden />
        Поділитися
      </Button>
    </div>
  );
});

const FactionCard: FC<{ side: GameSide }> = observer(({ side }) => {
  const isMine = isMySide(side.rotation);
  const rotationTheme = getRotationTheme(side.rotation?.type);

  return (
    <div
      className={cn(
        CARD_CLASS_NAME,
        'flex min-w-0 items-start justify-between gap-3 bg-linear-to-b to-transparent px-4 pt-3.5 pb-3',
        getSideTheme(side.type).fade,
      )}>
      <div className="min-w-0">
        <p className={cn('text-sm font-semibold tracking-widest uppercase', FACTION_TEXT_CLASS_NAME[side.type])}>
          {side.role}
        </p>
        <p className="text-xl leading-tight font-bold wrap-anywhere">{side.name}</p>
        {side.rotation && (
          <p
            className={cn(
              'mt-1.5 w-fit rounded-md px-2 py-0.5 text-sm font-semibold',
              rotationTheme.badge,
              isMine && rotationTheme.edge,
            )}>
            Грає {side.rotation.name}
            {isMine && ' (ви)'}
          </p>
        )}
      </div>
      <p className="shrink-0 text-right text-sm leading-tight text-zinc-300">
        <b className="block text-4xl leading-[0.95] font-extrabold text-white tabular-nums">{side.slotsCount}</b>
        {formatSlotsWord(side.slotsCount)}
      </p>
    </div>
  );
});

type GameDetailsProps = {
  game: Game;
  weekendId: string;
  tab: GameTab;
  onTabChange: (tab: GameTab) => void;
};

/** Усе про обрану гру: місія, фракції, слоти, озброєння, уніформа та опис. */
export const GameDetails: FC<GameDetailsProps> = observer(({ game, weekendId, tab, onTabChange }) => {
  const id = useId();
  const mission: Mission | undefined = game.mission;
  const version = game.missionVersion;
  const name = getGameName(game);
  const sides = getGameSides(game);
  const mySide = sides.find(side => isMySide(side.rotation));
  const description = mission?.description;

  const tabs: { value: GameTab; label: string }[] = [
    { value: 'slots', label: 'Слоти' },
    { value: 'gear', label: getMissionGear(sides).label },
    { value: 'about', label: 'Опис' },
  ];

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;

    event.preventDefault();
    const nextIndex = (next + tabs.length) % tabs.length;
    onTabChange(tabs[nextIndex].value);
    (event.currentTarget.parentElement?.children[nextIndex] as HTMLElement | undefined)?.focus();
  };

  return (
    <article aria-label={name}>
      <div
        className={cn(
          CARD_CLASS_NAME,
          'grid grid-cols-[minmax(0,1fr)] gap-4 rounded-[1.375rem] p-3.5 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-x-7 xl:grid-cols-[27.5rem_minmax(0,1fr)_14.375rem] 2xl:grid-cols-[30.875rem_minmax(0,1fr)_16.25rem]',
        )}>
        <div className="relative aspect-2/1 self-center overflow-hidden rounded-[0.875rem] bg-neutral-900">
          <MissionCover
            url={mission?.image?.url}
            sizes="(min-width: 1536px) 494px, (min-width: 1280px) 440px, (min-width: 768px) 40vw, 100vw"
            placeholderClassName="p-7"
          />
        </div>

        <div className="flex min-w-0 flex-col px-1 md:px-0 md:py-1">
          <div className="flex flex-wrap gap-1">
            {mission?.missionType && (
              <span className={TAG_CLASS_NAME}>{MissionModel.missionTypeLabels[mission.missionType]}</span>
            )}
            {mission?.missionObjective && (
              <span className={TAG_CLASS_NAME}>{MissionModel.missionObjectiveLabels[mission.missionObjective]}</span>
            )}
          </div>
          <h3
            className={cn(
              'mt-2 leading-[1.04]! font-extrabold tracking-tight wrap-anywhere',
              name.length > LONG_NAME_LENGTH
                ? 'text-[1.75rem] sm:text-[2.125rem]'
                : 'text-[2.125rem] sm:text-[2.75rem]',
            )}>
            {name}
          </h3>
          {mission && (
            <MissionAuthorsText
              mission={mission}
              className="mt-1.5 text-[17px] wrap-anywhere text-zinc-300 [&_.text-neutral-400]:text-white [&_a]:whitespace-normal!"
              userClassName="font-semibold text-white"
            />
          )}

          <dl className="mt-auto grid grid-cols-2 gap-x-5 gap-y-3 pt-4.5 sm:grid-cols-[repeat(3,auto)]">
            <Fact icon={<CalendarIcon />} label="Дата">
              {formatGameDay(game.date)}
            </Fact>
            {mission?.island?.name && (
              <Fact icon={<MapIcon />} label="Карта">
                {mission.island.name}
              </Fact>
            )}
            <Fact icon={<UsersIcon />} label="Усього слотів">
              {MissionModel.getTotalSlots(version)}
            </Fact>
            <Fact icon={<TagIcon />} label="Версія">
              {version.version} від {dayjs(version.updatedAt).format('DD.MM.YYYY')}
            </Fact>
            {version.inGameTime && (
              <Fact icon={<ClockIcon />} label="Ігровий час">
                {dayjs(version.inGameTime).format('HH:mm')}
              </Fact>
            )}
            {version.weather && (
              <Fact icon={<CloudSunIcon />} label="Погода">
                {version.weather.replace(/\.$/, '')}
              </Fact>
            )}
            {game.admin && (
              <Fact icon={<UserRoundCogIcon />} label="Ігровий адміністратор">
                <UserNicknameText user={game.admin} className="whitespace-normal! [&_.text-neutral-400]:text-white" />
              </Fact>
            )}
          </dl>
        </div>

        <GameActions game={game} weekendId={weekendId} />
      </div>

      <div className={cn(getFactionGridClassName(sides.length), 'mt-3')}>
        {sides.map(side => (
          <FactionCard key={side.key} side={side} />
        ))}
      </div>

      <div
        role="tablist"
        aria-label="Деталі місії"
        className={cn(SEGMENT_GROUP_CLASS_NAME, 'mt-3 overflow-x-auto [scrollbar-width:none] sm:w-fit')}>
        {tabs.map(({ value, label }, index) => (
          <button
            key={value}
            type="button"
            role="tab"
            id={`${id}-${value}`}
            aria-controls={`${id}-panel`}
            aria-selected={tab === value}
            tabIndex={tab === value ? 0 : -1}
            onClick={() => onTabChange(value)}
            onKeyDown={event => handleTabKeyDown(event, index)}
            className={cn(
              SEGMENT_CLASS_NAME,
              'min-h-10 grow px-2.5 whitespace-nowrap aria-selected:bg-white/16 aria-selected:text-white sm:px-4',
            )}>
            {label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-${tab}`}
        tabIndex={0}
        className={cn(FOCUS_RING_CLASS_NAME, 'mt-2 rounded-2xl')}>
        {tab === 'about' ? (
          <div className={BLOCK_CLASS_NAME}>
            {description && getMessageText(description).trim() ? (
              <MessageContent
                message={description}
                textOnly
                className="max-w-[80ch] wrap-anywhere text-white [&_p]:mb-2"
              />
            ) : (
              'Опис не додано.'
            )}
          </div>
        ) : (
          <GameFactions
            key={`${game.id}-${tab}-${mySide?.key}`}
            sides={sides}
            view={tab}
            initialKey={mySide?.key ?? 'attack'}
          />
        )}
      </div>
    </article>
  );
});
