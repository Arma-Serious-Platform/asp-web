'use client';

import { observer } from 'mobx-react-lite';
import { CSSProperties, FC } from 'react';

import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { plural } from '@/shared/utils/plural';

import { HqPlansState } from '../state/hq-plans.state';
import { getSquadLoad, HqPlan } from '../state/plan-helpers';
import { getMineTheme } from './mine-theme';
import { ProgressBar } from './progress-bar';
import { SquadLogo } from './squad-logo';
import { formatSeats } from './squad-menu';

const MAX_COLUMNS = 6;

/** Рівні ряди: 5 загонів в один ряд, 8 — по чотири у два. */
const getColumns = (count: number) => Math.ceil(count / Math.ceil(count / MAX_COLUMNS));

type SquadSummaryProps = {
  model: HqPlansState;
  plan: HqPlan;
  mySquadId: string;
  selectedId: string | null;
  onSelect: (squadId: string | null) => void;
};

/** Загони сторони: скільки в них активних гравців і скільки місць вони вже отримали. */
export const SquadSummary: FC<SquadSummaryProps> = observer(({ model, plan, mySquadId, selectedId, onSelect }) => {
  if (model.squads.length === 0) return null;

  return (
    <div
      role="group"
      aria-label="Загони сторони"
      style={{ '--columns': getColumns(model.squads.length) } as CSSProperties}
      className="mt-2.5 flex gap-2 max-sm:-mx-3 max-sm:overflow-x-auto max-sm:px-3 max-sm:py-0.5 max-sm:[scrollbar-width:none] sm:grid sm:grid-cols-[repeat(var(--columns),minmax(0,1fr))] xl:gap-2.5">
      {model.squads.map(squad => {
        const { groups, seats } = getSquadLoad(plan.slots, squad.id);
        const active = squad.activeCount ?? 0;
        const isSelected = squad.id === selectedId;

        return (
          <button
            key={squad.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(isSelected ? null : squad.id)}
            className={cn(
              FOCUS_RING_CLASS_NAME,
              'grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] content-between items-center gap-x-2 gap-y-2 rounded-[0.875rem] px-2.5 py-2.25 text-left transition-colors max-sm:w-39.5 max-sm:shrink-0 xl:gap-x-2.75 xl:px-3.25 xl:py-2.5',
              isSelected ? 'bg-white/16 ring-1 ring-white/50 ring-inset' : 'bg-white/5.5 hover:bg-white/10',
            )}>
            <SquadLogo url={squad.logo?.url} className="size-8 max-sm:size-10.5 xl:size-10.5" />
            <span className="min-w-0 text-sm leading-tight text-zinc-300">
              <span className="block text-lg leading-[1.15] font-bold wrap-anywhere text-white">
                {squad.tag}
                {squad.id === mySquadId && (
                  <span className={cn('ml-1.25 text-sm font-semibold', getMineTheme(plan.side?.type).text)}>ваш</span>
                )}
              </span>
              <span className="block">
                {active} {plural(active, 'активний', 'активні', 'активних')}
              </span>
              <span className={cn('block', seats > active && 'text-amber-400')}>
                {groups > 0
                  ? `${groups} ${plural(groups, 'група', 'групи', 'груп')}, ${formatSeats(seats)}`
                  : 'Ще без слотів'}
              </span>
            </span>
            <ProgressBar value={seats} total={active} className="col-span-full" />
          </button>
        );
      })}
    </div>
  );
});
