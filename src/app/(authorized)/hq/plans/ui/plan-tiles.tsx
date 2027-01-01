'use client';

import { observer } from 'mobx-react-lite';
import Link from 'next/link';
import { FC } from 'react';

import { formatDaysUntil, formatGameDay } from '@/entities/weekend/weekend-games';
import { ROUTES } from '@/shared/config/routes';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { HqPlansState } from '../state/hq-plans.state';
import { countSeats, countTakenSeats, getPlanName, getPlanSides, HqPlanListItem } from '../state/plan-helpers';
import { ProgressBar } from './progress-bar';
import { SquadLogo } from './squad-logo';

const WARNING_CLASS_NAME = 'font-semibold text-amber-400';

const PlanTile: FC<{ model: HqPlansState; item: HqPlanListItem; isActive: boolean }> = observer(
  ({ model, item, isActive }) => {
    const plan = model.details[item.id];
    const total = plan ? countSeats(plan.slots) : 0;
    const taken = plan ? countTakenSeats(plan.slots) : 0;
    const isReady = Boolean(item.hqSquad && item.gameCommander);

    return (
      <Link
        data-slot="button"
        href={ROUTES.hq.planById(item.id)}
        scroll={false}
        aria-current={isActive ? 'page' : undefined}
        className={cn(
          FOCUS_RING_CLASS_NAME,
          'flex min-w-0 flex-col gap-2.25 rounded-[0.875rem] px-2.75 py-2.5 transition-colors focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:px-3.5 sm:py-3',
          isActive ? 'bg-lime-700/50 ring-2 ring-lime-600 ring-inset' : 'bg-white/5.5 hover:bg-white/10',
        )}>
        <span className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.25 sm:gap-3">
          <span className="text-[2.125rem] leading-[0.8] font-extrabold tracking-tighter tabular-nums sm:text-[2.625rem]">
            {item.game.position + 1}
          </span>
          <span className="min-w-0">
            <span className="line-clamp-2 text-[17px] leading-[1.12] font-bold tracking-tight wrap-anywhere sm:text-[19px]">
              {getPlanName(item)}
            </span>
            {plan && (
              <span className="block truncate text-[15px] leading-tight text-zinc-300">
                Ви: {getPlanSides(plan).own.role.toLowerCase()}
              </span>
            )}
          </span>
        </span>

        <span className="mt-auto flex min-h-5.5 items-center gap-2 text-[15px] leading-tight">
          {item.hqSquad && (
            <SquadLogo url={item.hqSquad.logo?.url ?? model.getSquadLogo(item.hqSquad.id)} className="size-5.5" />
          )}
          {!item.hqSquad ? (
            <span className={WARNING_CLASS_NAME}>Немає штабу</span>
          ) : !item.gameCommander ? (
            <span className={WARNING_CLASS_NAME}>Немає командира</span>
          ) : (
            <span className="min-w-0 truncate max-sm:hidden">{item.gameCommander.nickname}</span>
          )}
          {plan && (
            <span className={cn('ml-auto shrink-0 font-semibold tabular-nums', !isReady && 'max-sm:hidden')}>
              <span className="sr-only">Розподілено місць: </span>
              {taken} / {total}
            </span>
          )}
        </span>
        <ProgressBar value={taken} total={total} />
      </Link>
    );
  },
);

/** Майбутні ігри за днями: хто веде штаб і скільки місць уже роздано. */
export const PlanTiles: FC<{ model: HqPlansState; activeId?: string }> = observer(({ model, activeId }) => (
  <nav
    aria-label="Найближчі ігри"
    className={cn(
      'grid grid-cols-[minmax(0,1fr)] gap-x-3 gap-y-3.5',
      // Непарна кількість днів: перший займає весь рядок, далі п'ятниця і неділя поруч.
      model.upcomingDays.length > 1 && 'lg:grid-cols-2 lg:[&>:first-child:nth-last-child(odd)]:col-span-full',
    )}>
    {model.upcomingDays.map(({ key, plans }) => (
      <section key={key} className="flex min-w-0 flex-col">
        <h2 className="mb-2 flex flex-wrap items-baseline gap-x-2 text-lg leading-tight font-bold">
          {formatGameDay(key)}
          <span className="text-base font-semibold text-lime-400">{formatDaysUntil(key)}</span>
        </h2>
        <div className="grid flex-1 grid-cols-2 gap-2 sm:gap-3 [&>:last-child:nth-child(odd)]:col-span-full">
          {plans.map(plan => (
            <PlanTile key={plan.id} model={model} item={plan} isActive={plan.id === activeId} />
          ))}
        </div>
      </section>
    ))}
  </nav>
));
