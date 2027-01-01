'use client';

import { FC, ReactNode } from 'react';
import dayjs from 'dayjs';
import { CalendarIcon, ClockIcon, CloudSunIcon, MapIcon, TargetIcon } from 'lucide-react';

import { MissionModel } from '@/entities/mission/mission.model';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { getGameName, getNumberedGames } from '@/entities/weekend/weekend-games';
import { Game, MissionVersion, Weekend } from '@/shared/sdk/types';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { PopoverContent, PopoverRoot, PopoverTrigger } from '@/shared/ui/moleculas/popover';
import { cn } from '@/shared/utils/cn';
import { formatGameDate } from '@/shared/utils/date';

/** На вузькій картці місця мало, тож зображення менше. */
const IMAGE_CLASS_NAME =
  'size-9.5 shrink-0 rounded-lg bg-black/40 min-[381px]:size-11 @min-[860px]:size-9.5 @min-[980px]:size-11';

type FactionProps = {
  role: string;
  name?: string | null;
  sideType?: string | null;
  slots?: number | null;
  /** Сторона ротації, яка грає за цю фракцію. */
  rotation?: Game['attackSide'] | null;
};

const Faction: FC<FactionProps> = ({ role, name, sideType, slots, rotation }) => {
  if (!name) return null;

  return (
    <li>
      <span className={cn('font-bold', MissionModel.resolveMissionSideColor(sideType ?? undefined).text)}>{name}</span>
      {typeof slots === 'number' && <span className="text-zinc-300"> ({slots})</span>}
      <span className="block text-[0.9375rem] leading-snug text-zinc-300">
        {role}
        {rotation?.name && (
          <>
            {' · грає '}
            <span className={MissionModel.resolveMissionSideColor(rotation.type).text}>{rotation.name}</span>
          </>
        )}
      </span>
    </li>
  );
};

const Fact: FC<{ icon: ReactNode; children: ReactNode }> = ({ icon, children }) => (
  <li className="flex items-center gap-1.5 [&_svg]:size-4.25 [&_svg]:shrink-0 [&_svg]:text-zinc-400">
    {icon}
    {children}
  </li>
);

const GameDetails: FC<{ game: Game }> = ({ game }) => {
  const version: Partial<MissionVersion> = game.missionVersion ?? {};
  const mission = game.mission ?? {};
  const roles = MissionModel.getMissionSideRoleLabels(mission.missionObjective);
  const allyRole = version.friendlyTo === version.attackSideType ? roles.attack : roles.defense;

  return (
    <div className="grid gap-3 px-2.5 py-2">
      <h3 className="text-[1.1875rem] leading-tight font-bold wrap-anywhere">{getGameName(game)}</h3>

      <ul className="flex flex-wrap gap-x-3.5 gap-y-1 text-zinc-300">
        {game.date && <Fact icon={<CalendarIcon />}>{formatGameDate(game.date)}</Fact>}
        {mission.island?.name && <Fact icon={<MapIcon />}>{mission.island.name}</Fact>}
        {version.inGameTime && <Fact icon={<ClockIcon />}>{dayjs(version.inGameTime).format('HH:mm')}</Fact>}
        {version.weather && <Fact icon={<CloudSunIcon />}>{version.weather}</Fact>}
        {mission.missionObjective && (
          <Fact icon={<TargetIcon />}>{MissionModel.missionObjectiveLabels[mission.missionObjective]}</Fact>
        )}
      </ul>

      <ul className="grid gap-2 border-y border-white/10 py-2.5 empty:hidden">
        <Faction
          role={roles.attack}
          name={version.attackSideName}
          sideType={version.attackSideType}
          slots={version.attackSideSlots}
          rotation={game.attackSide}
        />
        <Faction
          role={roles.defense}
          name={version.defenseSideName}
          sideType={version.defenseSideType}
          slots={version.defenseSideSlots}
          rotation={game.defenseSide}
        />
        <Faction
          role={`союзник (${allyRole})`}
          name={version.friendlySideName}
          sideType={version.friendlySideType}
          slots={version.friendlySideSlots}
        />
      </ul>

      <p>
        <span className="text-zinc-400">Адміністратор: </span>
        {game.admin ? (
          <UserNicknameText user={game.admin} link={false} className="font-semibold" />
        ) : (
          <span className="text-amber-300">не призначений</span>
        )}
      </p>
    </div>
  );
};

const GameButton: FC<{ game: Game }> = ({ game }) => {
  const name = getGameName(game);
  const imageUrl = game.mission?.image?.url;

  return (
    <PopoverRoot>
      <PopoverTrigger
        title={name}
        className={cn(
          'flex min-h-13 w-full min-w-0 cursor-pointer items-center gap-2 rounded-[10px] py-1 pr-2 pl-1 text-left transition-colors hover:bg-white/10 data-[state=open]:bg-white/10',
          FOCUS_RING_CLASS_NAME,
        )}>
        {imageUrl ? (
          <img src={imageUrl} alt="" loading="lazy" className={cn(IMAGE_CLASS_NAME, 'object-cover')} />
        ) : (
          <span aria-hidden className={cn(IMAGE_CLASS_NAME, 'grid place-items-center text-zinc-400')}>
            <MapIcon className="size-4.5" />
          </span>
        )}
        <span className="min-w-0">
          <span className="line-clamp-2 leading-[1.18] font-semibold wrap-anywhere">{name}</span>
          {game.admin ? (
            <span className="block truncate text-[0.9375rem] leading-tight font-semibold">
              <UserNicknameText user={game.admin} link={false} />
            </span>
          ) : (
            <span className="block text-[0.9375rem] leading-tight wrap-anywhere text-amber-300">
              Адмін не призначений
            </span>
          )}
        </span>
      </PopoverTrigger>
      <PopoverContent title="Гра" align="start" className="w-max max-w-[min(25rem,calc(100vw-1.5rem))] min-w-62">
        <GameDetails game={game} />
      </PopoverContent>
    </PopoverRoot>
  );
};

/** Ігри анонсу. Натискання показує подробиці гри. */
export const WeekendGames: FC<{ weekend: Weekend; className?: string }> = ({ weekend, className }) => {
  const games = getNumberedGames(weekend);

  if (!games.length) return <p className={cn('text-zinc-400', className)}>Ігор ще немає</p>;

  return (
    <ul
      className={cn('grid min-w-0 grid-cols-2 gap-x-2 gap-y-1 @min-[860px]:grid-cols-4 @min-[860px]:gap-1', className)}>
      {games.map(({ game }) => (
        <li key={game.id} className="min-w-0">
          <GameButton game={game} />
        </li>
      ))}
    </ul>
  );
};
