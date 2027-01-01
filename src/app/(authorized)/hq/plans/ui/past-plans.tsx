'use client';

import { observer } from 'mobx-react-lite';
import Link from 'next/link';
import { FC } from 'react';

import { MissionCover } from '@/entities/weekend/ui/game-tile';
import { ROUTES } from '@/shared/config/routes';
import { Button } from '@/shared/ui/atoms/button';
import { CARD_CLASS_NAME, FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { HqPlansState } from '../state/hq-plans.state';
import { formatPlanDates, getPlanName } from '../state/plan-helpers';
import { getMineTheme } from './mine-theme';

/** Архів: один рядок — одні ігрові вихідні. */
export const PastPlans: FC<{ model: HqPlansState; activeId?: string }> = observer(({ model, activeId }) => {
  const { pastWeeks, visiblePastWeeks, showMorePastWeeks } = model;
  if (pastWeeks.length === 0) return null;

  return (
    <section aria-labelledby="past-plans" className="mt-11">
      <h2 id="past-plans" className="text-[1.75rem] leading-tight font-extrabold tracking-tight">
        Минулі плани
      </h2>
      <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)] gap-2.5">
        {pastWeeks.slice(0, visiblePastWeeks).map(({ key, plans }) => (
          <div
            key={key}
            className={cn(
              CARD_CLASS_NAME,
              'grid grid-cols-[minmax(0,1fr)] items-center gap-x-4 gap-y-2 p-3 xl:grid-cols-[9.375rem_minmax(0,1fr)] xl:py-2.5 xl:pl-4.5',
            )}>
            <h3 className="text-lg leading-tight font-bold">{formatPlanDates(plans)}</h3>
            <div className="grid gap-2 min-[360px]:grid-cols-2 xl:grid-cols-4">
              {plans.map(plan => {
                const isActive = plan.id === activeId;

                return (
                  <Link
                    key={plan.id}
                    data-slot="button"
                    href={ROUTES.hq.planById(plan.id)}
                    scroll={false}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      FOCUS_RING_CLASS_NAME,
                      'flex min-h-12 min-w-0 items-center gap-2.5 rounded-[10px] py-1.25 pr-2.5 pl-1.25 leading-[1.15] transition-colors',
                      isActive ? 'bg-lime-700/50' : 'hover:bg-white/10',
                    )}>
                    <span className="relative h-8.5 w-11.5 shrink-0 overflow-hidden rounded-[7px] bg-neutral-900 sm:h-9.5 sm:w-15.5">
                      <MissionCover url={plan.game.mission?.image?.url} sizes="62px" placeholderClassName="p-1" />
                    </span>
                    <span className="min-w-0 wrap-anywhere">
                      <span className="line-clamp-2 font-semibold">{getPlanName(plan)}</span>
                      <span className="block text-sm leading-tight text-zinc-300">
                        {plan.hqSquad && (
                          <b className={cn('font-semibold', getMineTheme(plan.side?.type).text)}>
                            [{plan.hqSquad.tag}]{' '}
                          </b>
                        )}
                        {plan.gameCommander?.nickname ?? 'Без командира'}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {pastWeeks.length > visiblePastWeeks && (
        <div className="flex justify-center pt-3.5">
          <Button type="button" size="md" variant="soft" onClick={showMorePastWeeks}>
            Показати ще
          </Button>
        </div>
      )}
    </section>
  );
});
