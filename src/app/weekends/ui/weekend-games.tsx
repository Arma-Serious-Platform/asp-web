'use client';

import { FC, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { GameTile } from '@/entities/weekend/ui/game-tile';
import { formatDaysUntil, formatGameDay, getNumberedGames, groupByDay } from '@/entities/weekend/weekend-games';
import { ROUTES } from '@/shared/config/routes';
import { Weekend } from '@/shared/sdk/types';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { getStickyHeaderOffset } from '@/shared/utils/scroll';

import { GameDetails, GameTab } from './game-details';

/** Ігри анонсу за днями та подробиці обраної. */
export const WeekendGames: FC<{ weekend: Weekend; linkedGameId: string | null }> = ({ weekend, linkedGameId }) => {
  const detailsRef = useRef<HTMLDivElement>(null);
  const games = getNumberedGames(weekend);
  const linkedId = games.find(({ game }) => game.id === linkedGameId)?.game.id;
  const [selectedId, setSelectedId] = useState(linkedId);
  const [tab, setTab] = useState<GameTab>('slots');
  const selected = (games.find(({ game }) => game.id === selectedId) ?? games[0])?.game;

  useEffect(() => {
    if (linkedId) setSelectedId(linkedId);
  }, [linkedId]);

  if (!selected) return null;

  const selectGame = (gameId: string) => {
    flushSync(() => setSelectedId(gameId));
    // Адреса веде на обрану гру: її можна скопіювати або оновити сторінку.
    window.history.replaceState(null, '', ROUTES.weekendByAnchor(weekend.id, gameId));

    const top = detailsRef.current?.getBoundingClientRect().top ?? 0;
    if (top < getStickyHeaderOffset() || top > window.innerHeight * 0.6) {
      detailsRef.current?.scrollIntoView({ block: 'start' });
    }
  };

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-3 gap-y-4.5 sm:grid-cols-[repeat(auto-fit,minmax(18.125rem,1fr))]">
        {groupByDay(games).map(({ date, games: dayGames }) => (
          <section key={date} className="flex min-w-0 flex-col">
            <h3 className="mb-2 flex flex-wrap items-baseline gap-x-2.5 text-lg leading-[1.3] font-bold">
              {formatGameDay(date)}
              <span className="text-base font-semibold text-lime-400">{formatDaysUntil(date)}</span>
            </h3>
            <div className="grid flex-1 grid-cols-[minmax(0,1fr)] gap-2 lg:grid-cols-2 lg:gap-3">
              {dayGames.map(({ game, number }) => {
                const isSelected = game === selected;

                return (
                  <button
                    key={game.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => selectGame(game.id)}
                    className={cn(
                      FOCUS_RING_CLASS_NAME,
                      'relative grid w-full cursor-pointer grid-cols-[6.5rem_minmax(0,1fr)] overflow-hidden rounded-2xl transition-colors focus-visible:ring-offset-2 focus-visible:ring-offset-black lg:grid-cols-[minmax(0,1fr)] lg:grid-rows-[auto_1fr]',
                      isSelected
                        ? 'bg-linear-to-b from-lime-700/75 to-lime-700/40 after:pointer-events-none after:absolute after:inset-0 after:rounded-2xl after:ring-2 after:ring-lime-500 after:ring-inset'
                        : 'bg-white/5.5 hover:bg-white/10',
                    )}>
                    <GameTile game={game} number={number} isVerticalOnDesktop />
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <div ref={detailsRef} className="mt-3">
        <GameDetails game={selected} weekendId={weekend.id} tab={tab} onTabChange={setTab} />
      </div>
    </>
  );
};
