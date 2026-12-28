'use client';

import { observer } from 'mobx-react-lite';
import { FC, useEffect, useState } from 'react';

import { getMessageText, MessageContent } from '@/entities/comment/lexical-message';
import { formatSlotsWord } from '@/entities/mission/mission-slots';
import { MissionModel } from '@/entities/mission/mission.model';
import { getRotationTheme } from '@/entities/side/rotation-theme';
import { GameSide } from '@/entities/weekend/weekend-games';
import {
  BLOCK_CLASS_NAME,
  CARD_CLASS_NAME,
  FOCUS_RING_CLASS_NAME,
  getSideTheme,
  SEGMENT_CLASS_NAME,
  SEGMENT_GROUP_CLASS_NAME,
  SEGMENT_HEIGHT_CLASS_NAME,
  SEGMENT_PRESSED_CLASS_NAME,
} from '@/shared/ui/design-system';
import { ScreenshotPreviewDialog } from '@/shared/ui/moleculas/screenshot-preview-dialog';
import { cn } from '@/shared/utils/cn';

import { HqPlansState } from '../state/hq-plans.state';
import { getPlanSides, getSeats, getSlotParts, HqPlan } from '../state/plan-helpers';

const ROW_CLASS_NAME = 'flex items-start gap-3.5 border-t border-white/7 px-4 py-2 leading-[1.3]';

type View = 'weaponry' | 'uniform' | 'slots' | 'about';

const VIEWS: { value: View; label: string }[] = [
  { value: 'weaponry', label: 'Озброєння' },
  { value: 'uniform', label: 'Уніформа' },
  { value: 'slots', label: 'Слоти' },
  { value: 'about', label: 'Опис' },
];

const EmptyRow: FC<{ children: string }> = ({ children }) => (
  <p className={cn(ROW_CLASS_NAME, 'text-zinc-400')}>{children}</p>
);

const WeaponryList: FC<{ side: GameSide }> = ({ side }) =>
  side.weaponry.length === 0 ? (
    <EmptyRow>Озброєння не додано</EmptyRow>
  ) : (
    <ul>
      {side.weaponry.map((item, index) => (
        <li key={item.id || index} className={ROW_CLASS_NAME}>
          <span className="min-w-0 flex-1 wrap-anywhere">
            {item.name}
            {item.description && <span className="block text-[15px] text-zinc-300">{item.description}</span>}
          </span>
          <b className="tabular-nums">× {item.count}</b>
        </li>
      ))}
    </ul>
  );

const SlotList: FC<{ side: GameSide; isLoaded: boolean; isFailed: boolean }> = ({ side, isLoaded, isFailed }) => {
  if (isFailed) return <EmptyRow>Не вдалося завантажити слоти</EmptyRow>;
  if (!isLoaded) {
    return <div role="status" aria-label="Завантаження слотів" className="h-40 animate-pulse bg-white/5" />;
  }
  if (side.slots.length === 0) return <EmptyRow>Слоти не додано</EmptyRow>;

  return (
    <ul>
      {side.slots.map((slot, index) => {
        const { role, details } = getSlotParts(slot.name);

        return (
          <li key={`${slot.callsign}-${index}`} className={ROW_CLASS_NAME}>
            <span className={cn('w-18.5 shrink-0 font-bold wrap-anywhere', MissionModel.sideTypeColors[side.type])}>
              {slot.callsign}
            </span>
            <span className="min-w-0 flex-1 wrap-anywhere">
              {role}
              {details && <span className="block text-[15px] text-zinc-300">{details}</span>}
            </span>
            <b className="tabular-nums">{getSeats(slot.count)}</b>
          </li>
        );
      })}
    </ul>
  );
};

const UniformGrid: FC<{ side: GameSide }> = ({ side }) => {
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const count = side.uniform.length;
  const move = (step: number) =>
    setPreviewIndex(current => (current === null ? null : (current + step + count) % count));

  if (count === 0) return <EmptyRow>Знімків ще немає</EmptyRow>;

  return (
    <div className="grid grid-cols-2 gap-2 px-3.5 pt-1 pb-3.5">
      {side.uniform.map((screenshot, index) => (
        <button
          key={screenshot.id}
          type="button"
          aria-label={`Збільшити знімок уніформи ${side.name}, ${index + 1}`}
          onClick={() => setPreviewIndex(index)}
          className={cn(
            FOCUS_RING_CLASS_NAME,
            'aspect-16/10 cursor-zoom-in overflow-hidden rounded-[10px] bg-black/30 hover:[&>img]:brightness-115',
          )}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={screenshot.url} alt="" loading="lazy" className="size-full object-cover" />
        </button>
      ))}
      <ScreenshotPreviewDialog
        open={previewIndex !== null}
        onOpenChange={open => !open && setPreviewIndex(null)}
        imageUrl={previewIndex === null ? null : (side.uniform[previewIndex]?.url ?? null)}
        canNavigate={count > 1}
        onPrevious={() => move(-1)}
        onNext={() => move(1)}
      />
    </div>
  );
};

const FactionHeader: FC<{ side: GameSide; isMine: boolean }> = ({ side, isMine }) => {
  const rotationTheme = getRotationTheme(side.rotation?.type);

  return (
    <header
      className={cn(
        'flex items-start justify-between gap-3 bg-linear-to-b to-transparent px-4 pt-3.5 pb-3',
        getSideTheme(side.type).fade,
      )}>
      <div className="min-w-0">
        <p
          className={cn(
            'text-sm leading-tight font-semibold tracking-widest uppercase',
            MissionModel.sideTypeColors[side.type],
          )}>
          {side.role}
        </p>
        <h3 className="text-xl leading-[1.15] font-bold wrap-anywhere">{side.name}</h3>
        {side.rotation && (
          <p
            className={cn(
              'mt-1.5 w-fit rounded-md px-2 py-0.5 text-sm font-semibold',
              rotationTheme.badge,
              isMine && rotationTheme.edge,
            )}>
            Грає {side.rotation.name}
            {isMine && ' (ви)'}
          </p>
        )}
      </div>
      <p className="shrink-0 text-right text-sm leading-tight text-zinc-300">
        <b className="block text-[2.125rem] leading-[0.95] font-extrabold text-white tabular-nums">{side.slotsCount}</b>
        {formatSlotsWord(side.slotsCount)}
      </p>
    </header>
  );
};

/** Склад усіх фракцій місії та її опис. */
export const PlanMission: FC<{ model: HqPlansState; plan: HqPlan }> = observer(({ model, plan }) => {
  const [view, setView] = useState<View>('weaponry');
  const { game } = plan;
  const missionSlots = model.missionSlots[game.id];
  const { own, ally, enemy, enemyAlly } = getPlanSides(plan, missionSlots);
  const sides = [own, ally, enemy, enemyAlly].filter(side => side !== undefined);
  const description = game.mission?.description;

  useEffect(() => {
    // План містить лише власні слоти, слоти всіх сторін є в анонсі.
    if (view === 'slots') void model.loadMissionSlots(game);
  }, [game, model, view]);

  return (
    <>
      <div
        role="group"
        aria-label="Про місію"
        className={cn(SEGMENT_GROUP_CLASS_NAME, 'mt-3.5 overflow-x-auto [scrollbar-width:none] sm:w-fit')}>
        {VIEWS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => setView(value)}
            className={cn(
              SEGMENT_CLASS_NAME,
              SEGMENT_HEIGHT_CLASS_NAME,
              SEGMENT_PRESSED_CLASS_NAME,
              'grow px-2 whitespace-nowrap sm:px-3.5',
            )}>
            {label}
          </button>
        ))}
      </div>

      {view === 'about' ? (
        <div className={cn(BLOCK_CLASS_NAME, 'mt-2.5')}>
          {description && getMessageText(description).trim() ? (
            <MessageContent
              message={description}
              textOnly
              className="max-w-[80ch] text-base leading-normal wrap-anywhere text-white [&_p]:mb-2"
            />
          ) : (
            'Опис не додано.'
          )}
        </div>
      ) : (
        <div
          className={cn(
            'mt-2.5 grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2',
            sides.length > 2 && 'xl:grid-cols-3',
          )}>
          {sides.map(side => (
            <section key={side.key} aria-label={side.name} className={cn(CARD_CLASS_NAME, 'min-w-0 overflow-hidden')}>
              <FactionHeader side={side} isMine={side === own || side === ally} />
              {view === 'weaponry' && <WeaponryList side={side} />}
              {view === 'uniform' && <UniformGrid side={side} />}
              {view === 'slots' && (
                <SlotList
                  side={side}
                  isLoaded={Boolean(missionSlots)}
                  isFailed={model.failedMissionSlotsId === game.id}
                />
              )}
            </section>
          ))}
        </div>
      )}
    </>
  );
});
