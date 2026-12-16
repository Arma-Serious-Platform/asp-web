'use client';

import { Popover } from '@base-ui/react/popover';
import { ArrowRightIcon, CalendarClockIcon, ChevronDownIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import NextLink from 'next/link';
import { FC, useEffect, useId, useState } from 'react';

import { GameTile } from '@/entities/weekend/ui/game-tile';
import { formatDaysUntil, formatGameDay, groupByDay } from '@/entities/weekend/weekend-games';
import { ROUTES } from '@/shared/config/routes';
import { Button } from '@/shared/ui/atoms/button';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { formatGameDate } from '@/shared/utils/date';

import { upcomingGamesState } from '../state/upcoming-games.state';

const DESKTOP_QUERY = '(min-width: 1280px)';

/** Ігри найближчого анонсу за днями. Картка веде до гри на сторінці анонсів. */
const UpcomingGamesList: FC<{ onNavigate: () => void; className?: string }> = observer(({ onNavigate, className }) => {
  const weekendId = upcomingGamesState.weekend?.id;

  if (!upcomingGamesState.isLoaded) {
    return (
      <div role="status" aria-label="Завантаження ігор" className={cn('grid gap-2', className)}>
        {[0, 1].map(index => (
          <div key={index} className="h-32 animate-pulse rounded-[14px] bg-white/10" />
        ))}
      </div>
    );
  }

  return (
    <div className={cn('grid grid-cols-[minmax(0,1fr)] gap-x-3 gap-y-3.5', className)}>
      {groupByDay(upcomingGamesState.games).map(({ date, games }) => (
        <section key={date} className="grid min-w-0 auto-rows-fr grid-rows-[auto] gap-2">
          <h3 className="leading-[1.3] font-bold text-white">
            {formatGameDay(date)} <span className="ml-1 font-semibold text-lime-400">{formatDaysUntil(date)}</span>
          </h3>
          {games.map(({ game, number }) => (
            <NextLink
              key={game.id}
              data-slot="button"
              href={weekendId ? ROUTES.weekendByAnchor(weekendId, game.id) : ROUTES.weekends}
              onClick={onNavigate}
              className={cn(
                FOCUS_RING_CLASS_NAME,
                'grid grid-cols-[6.5rem_minmax(0,1fr)] overflow-hidden rounded-[14px] bg-white/5.5 transition-colors hover:bg-white/12 focus-visible:ring-inset',
              )}>
              <GameTile game={game} number={number} />
            </NextLink>
          ))}
        </section>
      ))}
    </div>
  );
});

/** Дата найближчої гри. До завантаження — заглушка тієї ж ширини, щоб напис поруч не зсувався. */
const NextGameDate: FC<{ className?: string }> = observer(({ className }) => {
  const nextDate = upcomingGamesState.isLoaded ? groupByDay(upcomingGamesState.games)[0]?.date : undefined;

  return (
    <span className={cn('inline-flex w-[5ch] shrink-0 items-center', className)}>
      {nextDate ? (
        <span className="whitespace-nowrap tracking-normal text-lime-400 tabular-nums">
          {formatGameDate(nextDate, 'DD.MM')}
        </span>
      ) : (
        <span aria-hidden className="h-3 w-full animate-pulse rounded-sm bg-white/10" />
      )}
    </span>
  );
});

/** Кнопка «Найближчі ігри» у верхній панелі шапки (десктоп) зі списком ігор при наведенні чи натисканні. */
export const UpcomingGames: FC<{ className?: string }> = observer(({ className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isLoaded, games, weekend } = upcomingGamesState;

  useEffect(() => {
    // Верхню панель видно лише на десктопі — на мобільних не робимо зайвий запит.
    const query = window.matchMedia(DESKTOP_QUERY);
    const loadOnDesktop = () => {
      if (query.matches) void upcomingGamesState.init();
      else setIsOpen(false);
    };

    loadOnDesktop();
    query.addEventListener('change', loadOnDesktop);
    return () => query.removeEventListener('change', loadOnDesktop);
  }, []);

  if (isLoaded && games.length === 0) return null;

  const isSingleDay = groupByDay(games).length === 1;
  const close = () => setIsOpen(false);

  return (
    <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
      <Popover.Trigger
        openOnHover
        delay={100}
        closeDelay={200}
        className={cn(
          FOCUS_RING_CLASS_NAME,
          'group flex h-8 cursor-pointer items-center gap-1.5 rounded-sm text-[11px] font-semibold tracking-[0.14em] text-zinc-400 uppercase transition-colors hover:text-white data-popup-open:text-white',
          className,
        )}>
        <CalendarClockIcon aria-hidden className="size-4 shrink-0" />
        <span className="whitespace-nowrap">Найближчі ігри</span>
        <NextGameDate />
        <ChevronDownIcon
          aria-hidden
          className="size-3 transition-transform duration-200 group-data-popup-open:rotate-180"
        />
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" collisionPadding={12} className="z-60">
          <Popover.Popup
            className={cn(
              'max-h-(--available-height) max-w-[calc(100vw-1.5rem)] origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-[1.125rem] bg-[#1b1b1c] p-3.5 text-white shadow-[0_18px_50px_rgba(0,0,0,0.7)] ring-1 ring-white/8 outline-hidden transition-opacity duration-150 ring-inset data-ending-style:opacity-0 data-starting-style:opacity-0',
              isSingleDay ? 'w-105' : 'w-195',
            )}>
            <div className="mb-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <Popover.Title className="text-[1.3125rem] leading-tight font-bold">Найближчі ігри</Popover.Title>
                {weekend?.name && <p className="text-sm leading-[1.3] wrap-anywhere text-zinc-300">{weekend.name}</p>}
              </div>
              <Button asChild variant="soft" size="md">
                <NextLink href={ROUTES.weekends} onClick={close}>
                  Усі анонси
                  <ArrowRightIcon aria-hidden />
                </NextLink>
              </Button>
            </div>
            <UpcomingGamesList onNavigate={close} className={isSingleDay ? undefined : 'grid-cols-2'} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
});

/** Згорнутий список найближчих ігор у мобільному меню. */
export const MobileUpcomingGames: FC<{ isMenuOpen: boolean; onNavigate: () => void }> = observer(
  ({ isMenuOpen, onNavigate }) => {
    const listId = useId();
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
      // Завантажуємо лише тоді, коли меню справді відкрили.
      if (isMenuOpen) void upcomingGamesState.init();
    }, [isMenuOpen]);

    if (upcomingGamesState.isLoaded && upcomingGamesState.games.length === 0) return null;

    return (
      <div className="mt-3 rounded-lg border border-white/10 bg-black/60">
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-controls={listId}
          onClick={() => setIsExpanded(!isExpanded)}
          className={cn(
            FOCUS_RING_CLASS_NAME,
            'flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-left text-base font-semibold text-white',
          )}>
          <CalendarClockIcon aria-hidden className="size-5 shrink-0 text-zinc-300" />
          Найближчі ігри
          <NextGameDate className="ml-auto" />
          <ChevronDownIcon
            aria-hidden
            className={cn('size-5 shrink-0 transition-transform', isExpanded && 'rotate-180')}
          />
        </button>
        <div id={listId} hidden={!isExpanded} className="px-2 pt-1 pb-2">
          {isExpanded && <UpcomingGamesList onNavigate={onNavigate} />}
        </div>
      </div>
    );
  },
);
