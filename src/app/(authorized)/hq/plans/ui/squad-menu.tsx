'use client';

import { Menu } from '@base-ui/react/menu';
import { CheckIcon, PlusIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC } from 'react';

import { HeadquartersSlot } from '@/shared/sdk/types';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { plural } from '@/shared/utils/plural';

import { HqPlansState } from '../state/hq-plans.state';
import { getSeats, getSquadLoad, hasSquad, HqPlan, isTaken } from '../state/plan-helpers';
import { SquadLogo } from './squad-logo';

export const formatSeats = (count: number) => `${count} ${plural(count, 'місце', 'місця', 'місць')}`;

/** Вибір загонів для групи. Спершу ті, хто її хоче; одну групу можуть ділити кілька загонів. */
export const SquadMenu: FC<{ model: HqPlansState; plan: HqPlan; slot: HeadquartersSlot; className?: string }> =
  observer(({ model, plan, slot, className }) => {
    const squads = [...model.squads].sort(
      (a, b) => Number(hasSquad(slot.wantedSquads, b.id)) - Number(hasSquad(slot.wantedSquads, a.id)),
    );

    return (
      <Menu.Root modal={false}>
        <Menu.Trigger
          aria-label={`Призначити загін на ${slot.slotNumber}`}
          className={cn(FOCUS_RING_CLASS_NAME, className)}>
          <PlusIcon aria-hidden className="size-4" />
          {!isTaken(slot) && 'Призначити'}
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner align="start" sideOffset={6} collisionPadding={12} className="isolate z-50 outline-none">
            <Menu.Popup className="max-h-(--available-height) w-75 max-w-(--available-width) overflow-y-auto rounded-[0.875rem] bg-[#262928] p-1.5 text-white shadow-[0_18px_50px_rgba(0,0,0,0.7)] ring-1 ring-white/10 outline-none">
              <Menu.Group>
                <Menu.GroupLabel className="px-2.5 pt-1.5 pb-2 text-[15px] leading-tight font-semibold text-zinc-300">
                  {slot.slotNumber}, {formatSeats(getSeats(slot.slotCount))}
                </Menu.GroupLabel>
                {squads.map(squad => {
                  const { seats } = getSquadLoad(plan.slots, squad.id);

                  return (
                    <Menu.CheckboxItem
                      key={squad.id}
                      label={squad.tag}
                      checked={hasSquad(slot.assignedSquads, squad.id)}
                      onCheckedChange={() => void model.toggleAssignedSquad(plan.id, slot, squad)}
                      className="grid min-h-13 cursor-pointer grid-cols-[auto_minmax(0,1fr)_1.375rem] items-center gap-2.75 rounded-[10px] px-2.5 py-1.25 leading-tight outline-none data-highlighted:bg-white/10">
                      <SquadLogo url={squad.logo?.url} className="size-8.5" />
                      <span className="min-w-0 wrap-anywhere">
                        <b>{squad.tag}</b>
                        {hasSquad(slot.wantedSquads, squad.id) && <span className="text-lime-400"> хоче цю групу</span>}
                        <span
                          className={cn(
                            'block text-sm leading-tight',
                            seats > (squad.activeCount ?? 0) ? 'text-amber-400' : 'text-zinc-300',
                          )}>
                          Має {formatSeats(seats)}, активних {squad.activeCount ?? 0}
                        </span>
                      </span>
                      <span className="grid size-5.5 place-items-center rounded-md ring-2 ring-white/40 ring-inset in-data-checked:bg-lime-600 in-data-checked:ring-0">
                        <Menu.CheckboxItemIndicator>
                          <CheckIcon aria-hidden className="size-3.5 stroke-3" />
                        </Menu.CheckboxItemIndicator>
                      </span>
                    </Menu.CheckboxItem>
                  );
                })}
              </Menu.Group>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    );
  });
