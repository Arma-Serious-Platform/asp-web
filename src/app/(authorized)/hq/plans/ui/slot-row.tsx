'use client';

import { CheckIcon, HandIcon, PlusIcon, XIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC, PropsWithChildren } from 'react';
import toast from 'react-hot-toast';

import { MissionModel } from '@/entities/mission/mission.model';
import { HeadquartersSlot, HeadquartersSquadShort, MissionGameSide, User } from '@/shared/sdk/types';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { plural } from '@/shared/utils/plural';

import { HqPlansState } from '../state/hq-plans.state';
import { getSeats, getSlotParts, hasSquad, HqPlan, isTaken } from '../state/plan-helpers';
import { getMineTheme } from './mine-theme';
import { SquadLogo } from './squad-logo';
import { SquadMenu } from './squad-menu';
import { useDraft } from './use-draft';

/** З 1280px групи стоять рядками таблиці, вужче — картками. */
export const SLOT_COLUMNS_CLASS_NAME =
  'xl:grid-cols-[5.25rem_minmax(0,1.55fr)_3.125rem_minmax(10rem,1fr)_minmax(11.125rem,1.05fr)_8.375rem_minmax(8.125rem,1fr)] xl:gap-x-3.5';

const CHIP_CLASS_NAME =
  'inline-flex min-h-9.5 items-center gap-1.5 rounded-lg py-0.5 pr-2.5 pl-1.25 leading-none font-semibold xl:min-h-8';
const ADD_BUTTON_CLASS_NAME = cn(
  FOCUS_RING_CLASS_NAME,
  'inline-flex min-h-9.5 min-w-9.5 cursor-pointer items-center justify-center gap-1.25 rounded-lg bg-white/8 leading-none font-semibold transition-colors hover:bg-white/20 xl:min-h-8 xl:min-w-8',
);
const FIELD_TEXT_CLASS_NAME =
  'col-start-1 row-start-1 min-h-11 px-2.75 py-2.75 leading-[1.3] wrap-anywhere whitespace-pre-wrap sm:min-h-10.5 sm:py-2.5 xl:min-h-8.5 xl:px-2.25 xl:py-1.75 xl:text-[15px]';

const Label: FC<PropsWithChildren> = ({ children }) => (
  <span className="w-18 shrink-0 text-sm text-zinc-400 xl:hidden">{children}</span>
);

/** Поле росте разом із текстом: висоту задає прихована копія тексту під ним. */
const TextField: FC<{
  label: string;
  placeholder: string;
  value: string;
  onSave: (value: string) => Promise<boolean>;
}> = ({ label, placeholder, value, onSave }) => {
  const field = useDraft(value, onSave);

  return (
    <span className="grid min-w-0">
      <span aria-hidden className={cn(FIELD_TEXT_CLASS_NAME, 'invisible')}>
        {field.value}{' '}
      </span>
      <textarea
        {...field}
        rows={1}
        aria-label={label}
        placeholder={placeholder}
        className={cn(
          FOCUS_RING_CLASS_NAME,
          FIELD_TEXT_CLASS_NAME,
          'w-full resize-none overflow-hidden rounded-lg bg-white/8 transition-colors placeholder:text-zinc-400 hover:bg-white/14',
        )}
      />
    </span>
  );
};

type SlotRowProps = {
  model: HqPlansState;
  plan: HqPlan;
  slot: HeadquartersSlot;
  /** Колір фракції в місії. */
  factionType: MissionGameSide;
  squad: NonNullable<User['squad']>;
  isCommander: boolean;
};

export const SlotRow: FC<SlotRowProps> = observer(({ model, plan, slot, factionType, squad, isCommander }) => {
  const { role, details } = getSlotParts(slot.name, slot.weaponry);
  const seats = getSeats(slot.slotCount);
  const theme = getMineTheme(plan.side?.type);
  const isWanted = hasSquad(slot.wantedSquads, squad.id);

  const saveText = async (field: 'spawnPoint' | 'comment', value: string) => {
    const isSaved = await model.updateSlotText(plan.id, slot, field, value);
    if (isSaved) toast.success(`${slot.slotNumber}: збережено`);
    return isSaved;
  };

  const renderSquad = (item: HeadquartersSquadShort) => (
    <>
      <SquadLogo url={model.getSquadLogo(item.id)} />
      {item.tag}
    </>
  );

  const renderWanted = (item: HeadquartersSquadShort) => {
    if (hasSquad(slot.assignedSquads, item.id)) {
      return (
        <span key={item.id} title="Уже отримали цю групу" className={cn(CHIP_CLASS_NAME, 'bg-white/6')}>
          {renderSquad(item)}
          <CheckIcon aria-label="Уже отримали цю групу" className="size-3.5 stroke-3 text-lime-500" />
        </span>
      );
    }

    if (!isCommander) {
      return (
        <span key={item.id} className={cn(CHIP_CLASS_NAME, 'bg-white/12')}>
          {renderSquad(item)}
        </span>
      );
    }

    const title = `Віддати ${slot.slotNumber} загону ${item.tag}`;

    return (
      <button
        key={item.id}
        type="button"
        title={title}
        aria-label={title}
        onClick={() => void model.toggleAssignedSquad(plan.id, slot, item)}
        className={cn(
          FOCUS_RING_CLASS_NAME,
          CHIP_CLASS_NAME,
          'cursor-pointer bg-white/12 transition-colors hover:bg-white/22',
        )}>
        {renderSquad(item)}
      </button>
    );
  };

  const wantTitle = isWanted ? 'Більше не хочемо цю групу' : 'Наш загін хоче цю групу';

  return (
    <div
      role="group"
      aria-label={slot.slotNumber}
      className={cn(
        SLOT_COLUMNS_CLASS_NAME,
        'grid content-start gap-x-3 gap-y-2.25 rounded-[0.875rem] px-3.5 py-3.25 xl:min-h-15 xl:content-center xl:items-center xl:gap-y-0 xl:rounded-none xl:border-t xl:border-white/7 xl:px-4 xl:py-1.75',
        isCommander ? 'grid-cols-2' : 'grid-cols-[minmax(0,1fr)_auto]',
        hasSquad(slot.assignedSquads, squad.id) ? theme.row : 'bg-white/5.5 xl:bg-transparent',
      )}>
      <span
        className={cn(
          'text-lg leading-tight font-bold wrap-anywhere xl:text-[17px]',
          MissionModel.sideTypeColors[factionType],
        )}>
        {slot.slotNumber}
      </span>

      <span className="leading-tight wrap-anywhere max-xl:order-1 max-xl:col-span-full">
        <b className="block font-semibold">{role}</b>
        {details && <span className="mt-px block text-[15px] leading-tight text-zinc-300">{details}</span>}
      </span>

      <span className="text-xl leading-tight font-extrabold tabular-nums max-xl:text-right">
        {seats}
        <span className="text-[15px] font-normal text-zinc-300 xl:sr-only">
          {' '}
          {plural(seats, 'місце', 'місця', 'місць')}
        </span>
      </span>

      <div className="flex items-center gap-2 max-xl:order-2 max-xl:col-span-full">
        <Label>Загін</Label>
        <span className="flex min-w-0 flex-wrap items-center gap-1.25">
          {slot.assignedSquads.map(item => (
            <span
              key={item.id}
              className={cn(
                CHIP_CLASS_NAME,
                item.id === squad.id ? theme.chip : 'bg-lime-600/42',
                isCommander && 'py-0 pr-0',
              )}>
              {renderSquad(item)}
              {isCommander && (
                <button
                  type="button"
                  aria-label={`Зняти ${item.tag} з ${slot.slotNumber}`}
                  onClick={() => void model.toggleAssignedSquad(plan.id, slot, item)}
                  className={cn(
                    FOCUS_RING_CLASS_NAME,
                    'grid h-9.5 w-8 cursor-pointer place-items-center rounded-r-lg transition-colors hover:bg-black/35 xl:h-8 xl:w-6.5',
                  )}>
                  <XIcon aria-hidden className="size-3.5" />
                </button>
              )}
            </span>
          ))}
          {isCommander ? (
            <SquadMenu
              model={model}
              plan={plan}
              slot={slot}
              className={cn(ADD_BUTTON_CLASS_NAME, !isTaken(slot) && 'pr-2.75 pl-2')}
            />
          ) : (
            !isTaken(slot) && <span className="text-zinc-400">Вільно</span>
          )}
        </span>
      </div>

      <div className="flex items-center gap-2 max-xl:order-3 max-xl:col-span-full">
        <Label>Бажають</Label>
        <span className="flex min-w-0 flex-wrap items-center gap-1.25">
          {slot.wantedSquads.filter(item => isCommander || item.id !== squad.id).map(renderWanted)}
          <button
            type="button"
            aria-pressed={isWanted}
            aria-label={isCommander ? `Наш загін хоче ${slot.slotNumber}` : `Хочемо ${slot.slotNumber}`}
            title={wantTitle}
            onClick={() => void model.toggleWantedSquad(plan.id, slot, squad)}
            className={cn(ADD_BUTTON_CLASS_NAME, theme.pressed, !isCommander && 'pr-2.75 pl-2')}>
            {isCommander ? (
              <HandIcon aria-hidden className="size-4" />
            ) : (
              <>
                {isWanted ? <CheckIcon aria-hidden className="size-4" /> : <PlusIcon aria-hidden className="size-4" />}
                Хочемо
              </>
            )}
          </button>
        </span>
      </div>

      {(['spawnPoint', 'comment'] as const).map(field => {
        const label = field === 'comment' ? 'Коментар' : 'Спавн';
        const text = slot[field] ?? '';

        return isCommander ? (
          <div key={field} className="min-w-0 max-xl:order-4">
            <TextField
              label={`${label} ${slot.slotNumber}`}
              placeholder={label}
              value={text}
              onSave={value => saveText(field, value)}
            />
          </div>
        ) : (
          <div
            key={field}
            className={cn(
              'flex min-w-0 items-center gap-2 max-xl:order-4 max-xl:col-span-full',
              !text && 'max-xl:hidden',
            )}>
            <Label>{label}</Label>
            <span className="min-w-0 leading-[1.3] wrap-anywhere whitespace-pre-wrap xl:text-[15px]">{text}</span>
          </div>
        );
      })}
    </div>
  );
});
