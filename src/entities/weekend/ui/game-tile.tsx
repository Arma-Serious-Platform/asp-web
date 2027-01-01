'use client';

import { observer } from 'mobx-react-lite';
import Image from 'next/image';
import { FC, useState } from 'react';

import { MissionModel } from '@/entities/mission/mission.model';
import { isMySide } from '@/entities/side/my-side';
import { getRotationTheme } from '@/entities/side/rotation-theme';
import { Game, MissionGameSide } from '@/shared/sdk/types';
import { cn } from '@/shared/utils/cn';

import { getGameName, getGameSides } from '../weekend-games';

/** Обкладинка місії. Якщо її немає або вона не завантажилась — логотип. */
export const MissionCover: FC<{ url?: string | null; sizes: string; placeholderClassName?: string }> = ({
  url,
  sizes,
  placeholderClassName = 'p-5',
}) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const image = url && url !== failedUrl ? url : null;

  return (
    <Image
      src={image ?? '/images/logo.webp'}
      alt=""
      fill
      sizes={sizes}
      className={image ? 'object-cover' : cn('object-contain opacity-50', placeholderClassName)}
      unoptimized={!image?.startsWith('https')}
      onError={() => setFailedUrl(url ?? null)}
    />
  );
};

const FactionRow: FC<{ type: MissionGameSide; name: string; role: string; roleClassName?: string }> = ({
  type,
  name,
  role,
  roleClassName = 'text-zinc-300',
}) => (
  <span className="flex min-h-6 items-center gap-2 text-[15px] leading-[1.3]">
    <span
      aria-hidden
      className={cn('size-2.25 shrink-0 rounded-full', MissionModel.resolveMissionSideColor(type).dot)}
    />
    <span title={name} className="min-w-0 flex-1 truncate font-semibold text-white">
      {name}
    </span>
    <span className={cn('shrink-0', roleClassName)}>{role}</span>
  </span>
);

/** Хто проти кого грає. Фракція та її союзники — один блок, бо за них грає одна сторона ротації. */
const GameMatchup: FC<{ game: Game }> = observer(({ game }) => {
  const sides = getGameSides(game);
  const ally = sides.find(side => side.key === 'friendly');

  return (
    <span className="grid grid-cols-[minmax(0,1fr)] gap-0.75">
      {sides
        .filter(side => side.key !== 'friendly')
        .map(side => {
          const isMine = isMySide(side.rotation);
          const theme = getRotationTheme(side.rotation?.type);
          const roleColor = isMine ? theme.text : undefined;

          return (
            <span
              key={side.key}
              className={cn(
                '-mx-1 block rounded-[7px] px-2 py-0.5',
                isMine ? [theme.badge, theme.edge] : 'bg-black/28',
              )}>
              <FactionRow
                type={side.type}
                name={side.name}
                role={isMine ? `Ви: ${side.role.toLowerCase()}` : side.role}
                roleClassName={cn(roleColor, isMine && 'font-bold')}
              />
              {ally?.helps === side.key && (
                <FactionRow type={ally.type} name={ally.name} role="Союзник" roleClassName={roleColor} />
              )}
            </span>
          );
        })}
    </span>
  );
});

type GameTileProps = {
  game: Game;
  number: number;
  /** На широкому екрані обкладинка стає зверху. */
  isVerticalOnDesktop?: boolean;
};

/** Обкладинка з номером, назва, карта та сторони. Обгортку (кнопку чи посилання) дає місце використання. */
export const GameTile: FC<GameTileProps> = ({ game, number, isVerticalOnDesktop = false }) => (
  <>
    <span className={cn('relative block overflow-hidden bg-neutral-900', isVerticalOnDesktop && 'lg:aspect-2/1')}>
      <MissionCover
        url={game.mission?.image?.url}
        sizes={isVerticalOnDesktop ? '(min-width: 1024px) 25vw, 104px' : '104px'}
      />
      <span aria-hidden className="absolute inset-0 bg-linear-75 from-black/75 to-transparent to-62%" />
      <span
        className={cn(
          'absolute bottom-1 left-2.5 text-[2.875rem] leading-none font-extrabold tracking-tighter text-white tabular-nums',
          isVerticalOnDesktop && 'lg:left-3 lg:text-6xl',
        )}>
        {number}
      </span>
    </span>
    <span
      className={cn(
        'flex min-w-0 flex-col gap-2 p-3 text-left text-white',
        isVerticalOnDesktop && 'lg:px-3.5 lg:pb-3.5',
      )}>
      <span>
        <span className="block text-xl leading-[1.15] font-bold tracking-tight wrap-anywhere">{getGameName(game)}</span>
        {game.mission?.island?.name && (
          <span className="mt-0.5 block text-[15px] leading-[1.3] text-zinc-300">
            Карта: {game.mission.island.name}
          </span>
        )}
      </span>
      <GameMatchup game={game} />
    </span>
  </>
);
