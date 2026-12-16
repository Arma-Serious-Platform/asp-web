'use client';

import { ChevronDownIcon } from 'lucide-react';
import { FC, useEffect, useId, useState } from 'react';

import { MissionCover } from '@/entities/weekend/ui/game-tile';
import { formatWeekendDates, getGameName, getNumberedGames } from '@/entities/weekend/weekend-games';
import { Weekend } from '@/shared/sdk/types';
import { CARD_CLASS_NAME, FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { WeekendGames } from './weekend-games';

/** Згорнутий анонс: дати й мініатюри ігор. Відкривається цілком на місці. */
export const WeekendRow: FC<{ weekend: Weekend; linkedGameId: string | null }> = ({ weekend, linkedGameId }) => {
  const contentId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const games = getNumberedGames(weekend);
  const hasLinkedGame = games.some(({ game }) => game.id === linkedGameId);

  useEffect(() => {
    // Посилання веде саме на цей анонс.
    if (hasLinkedGame || window.location.hash === `#${weekend.id}`) setIsOpen(true);
  }, [hasLinkedGame, weekend.id]);

  return (
    <article id={weekend.id} className={cn(CARD_CLASS_NAME, 'min-w-0')}>
      <button
        type="button"
        id={`${weekend.id}-toggle`}
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          FOCUS_RING_CLASS_NAME,
          'grid min-h-15 w-full cursor-pointer grid-cols-[minmax(0,1fr)_1.25rem] items-center gap-x-3.5 rounded-2xl px-4 py-3 text-left transition-colors hover:bg-white/6 lg:min-h-18 lg:grid-cols-[11.875rem_minmax(0,1fr)_1.25rem] lg:py-2.5 lg:pl-5',
        )}>
        <span className="text-xl leading-tight font-bold">{formatWeekendDates(weekend)}</span>
        <ChevronDownIcon
          aria-hidden
          className={cn('size-5 transition-transform lg:col-start-3 lg:row-start-1', isOpen && 'rotate-180')}
        />
        {!isOpen && (
          <span className="col-span-full mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2 md:grid-cols-4 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mt-0 lg:gap-4">
            {games.map(({ game }) => (
              <span key={game.id} className="flex min-w-0 items-center gap-2.5">
                <span className="relative h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-neutral-900 lg:h-13 lg:w-21">
                  <MissionCover url={game.mission?.image?.url} sizes="84px" placeholderClassName="p-1.5" />
                </span>
                <span className="line-clamp-2 min-w-0 text-[15px] leading-[1.2] font-semibold wrap-anywhere lg:text-base lg:leading-[1.2]">
                  {getGameName(game)}
                </span>
              </span>
            ))}
          </span>
        )}
      </button>
      <div id={contentId} hidden={!isOpen} className="px-2 pt-1 pb-2 sm:px-3 sm:pb-3">
        {isOpen && <WeekendGames weekend={weekend} linkedGameId={linkedGameId} />}
      </div>
    </article>
  );
};
