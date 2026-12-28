'use client';

import { observer } from 'mobx-react-lite';
import { FC, useState } from 'react';

import { HeadquartersSlot, User } from '@/shared/sdk/types';
import {
  EMPTY_BLOCK_CLASS_NAME,
  SEGMENT_CLASS_NAME,
  SEGMENT_GROUP_CLASS_NAME,
  SEGMENT_HEIGHT_CLASS_NAME,
  SEGMENT_PRESSED_CLASS_NAME,
} from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { HqPlansState } from '../state/hq-plans.state';
import { countSeats, countTakenSeats, getPlanSides, hasSquad, HqPlan, isTaken } from '../state/plan-helpers';
import { SLOT_COLUMNS_CLASS_NAME, SlotRow } from './slot-row';
import { SquadSummary } from './squad-summary';

const BUTTON_CLASS_NAME = cn(
  SEGMENT_CLASS_NAME,
  SEGMENT_HEIGHT_CLASS_NAME,
  SEGMENT_PRESSED_CLASS_NAME,
  'grow px-2 whitespace-nowrap sm:px-3.5',
);
const GROUP_CLASS_NAME = cn(SEGMENT_GROUP_CLASS_NAME, 'overflow-x-auto [scrollbar-width:none] max-sm:w-full');
const COUNT_CLASS_NAME = 'ml-1.25 font-semibold text-zinc-400 tabular-nums';

type SlotFilter = 'all' | 'free' | 'wanted' | 'mine';

const FILTERS: Record<SlotFilter, { label: string; matches: (slot: HeadquartersSlot, squadId: string) => boolean }> = {
  all: { label: 'Усі', matches: () => true },
  free: { label: 'Вільні', matches: slot => !isTaken(slot) },
  wanted: { label: 'Є бажаючі', matches: slot => !isTaken(slot) && slot.wantedSquads.length > 0 },
  mine: { label: 'Мій загін', matches: (slot, squadId) => isSlotOfSquad(slot, squadId) },
};

const isSlotOfSquad = (slot: HeadquartersSlot, squadId: string) =>
  hasSquad(slot.assignedSquads, squadId) || hasSquad(slot.wantedSquads, squadId);

type PlanSlotsProps = {
  model: HqPlansState;
  plan: HqPlan;
  squad: NonNullable<User['squad']>;
  isCommander: boolean;
};

/** Розподіл груп між загонами. Змінює його командир гри, решта бачить і позначає бажані групи. */
export const PlanSlots: FC<PlanSlotsProps> = observer(({ model, plan, squad, isCommander }) => {
  const [filter, setFilter] = useState<SlotFilter>('all');
  const [squadId, setSquadId] = useState<string | null>(null);
  const [isAllyOpen, setIsAllyOpen] = useState(false);

  const { own, ally } = getPlanSides(plan);
  const allySlots = ally ? plan.slots.filter(slot => slot.missionGameSide === ally.type) : [];
  const ownSlots = plan.slots.filter(slot => !allySlots.includes(slot));
  const factions = [{ side: own, slots: ownSlots }];
  if (ally && allySlots.length > 0) factions.push({ side: ally, slots: allySlots });

  const activeFaction = (isAllyOpen && factions[1]) || factions[0];
  const visibleSlots = activeFaction.slots.filter(slot =>
    squadId ? isSlotOfSquad(slot, squadId) : FILTERS[filter].matches(slot, squad.id),
  );

  return (
    <>
      <SquadSummary model={model} plan={plan} mySquadId={squad.id} selectedId={squadId} onSelect={setSquadId} />

      <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
        {factions.length > 1 && (
          <div role="group" aria-label="Фракція" className={GROUP_CLASS_NAME}>
            {factions.map(({ side, slots }, index) => (
              <button
                key={side.key}
                type="button"
                aria-pressed={side === activeFaction.side}
                onClick={() => setIsAllyOpen(index === 1)}
                className={BUTTON_CLASS_NAME}>
                {side.name}
                <span className={COUNT_CLASS_NAME}>
                  {countTakenSeats(slots)} / {countSeats(slots)}
                </span>
              </button>
            ))}
          </div>
        )}
        <div role="group" aria-label="Показати групи" className={GROUP_CLASS_NAME}>
          {(Object.keys(FILTERS) as SlotFilter[]).map(key => (
            <button
              key={key}
              type="button"
              aria-pressed={!squadId && filter === key}
              onClick={() => {
                setSquadId(null);
                setFilter(key);
              }}
              className={BUTTON_CLASS_NAME}>
              {FILTERS[key].label}
              <span className={COUNT_CLASS_NAME}>
                {activeFaction.slots.filter(slot => FILTERS[key].matches(slot, squad.id)).length}
              </span>
            </button>
          ))}
        </div>
        <p className="text-[15px] text-zinc-300 max-sm:w-full sm:ml-auto">
          {isCommander
            ? 'Натисніть на загін серед бажаючих, щоб віддати йому групу'
            : plan.gameCommanderId
              ? 'Слоти розподіляє командир гри'
              : 'Позначте «Хочемо»: командир побачить це, коли його оберуть'}
        </p>
      </div>

      {visibleSlots.length === 0 ? (
        <p className={cn(EMPTY_BLOCK_CLASS_NAME, 'mt-2.5')}>
          {activeFaction.slots.length === 0 ? 'Слотів для цієї місії ще немає.' : 'Тут немає груп за цим фільтром.'}
        </p>
      ) : (
        <div className="mt-2.5 grid grid-cols-[repeat(auto-fill,minmax(min(100%,21.25rem),1fr))] gap-2.5 xl:block xl:overflow-hidden xl:rounded-2xl xl:bg-white/5.5 xl:pt-1">
          <div
            aria-hidden
            className={cn(SLOT_COLUMNS_CLASS_NAME, 'hidden min-h-9 items-center px-4 text-sm text-zinc-400 xl:grid')}>
            {['Група', 'Склад', 'Місць', 'Загін', 'Бажають', 'Спавн', 'Коментар'].map(title => (
              <span key={title}>{title}</span>
            ))}
          </div>
          {visibleSlots.map(slot => (
            <SlotRow
              key={slot.id}
              model={model}
              plan={plan}
              slot={slot}
              factionType={activeFaction.side.type}
              squad={squad}
              isCommander={isCommander}
            />
          ))}
        </div>
      )}
    </>
  );
});
