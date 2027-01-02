import { FC, MouseEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { getMissionGear } from '@/entities/mission/mission-gear';
import { formatSlotName, formatSlotsWord } from '@/entities/mission/mission-slots';
import { MissionModel } from '@/entities/mission/mission.model';
import {
  MissionGameSide,
  MissionObjective,
  MissionSlot,
  MissionVersion,
  MissionVersionScreenshot,
  MissionWeaponry,
} from '@/shared/sdk/types';
import { ScreenshotPreviewDialog } from '@/shared/ui/moleculas/screenshot-preview-dialog';
import { cn } from '@/shared/utils/cn';
import { getStickyHeaderOffset } from '@/shared/utils/scroll';

import {
  CARD_CLASS_NAME,
  EYEBROW_CLASS_NAME,
  FOCUS_RING_CLASS_NAME,
  getSideTheme,
  SEGMENT_CLASS_NAME,
  SEGMENT_GROUP_CLASS_NAME,
  SEGMENT_PRESSED_CLASS_NAME,
} from '@/shared/ui/design-system';

const VISIBLE_SLOTS = 8;
const VISIBLE_WEAPONRY = 5;
const COLUMNS_CLASS_NAME: Record<number, string> = { 1: '', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3' };
/** Група рядків на темнішій підкладці, між рядками тонкі лінії. */
const GROUP_CLASS_NAME = 'overflow-hidden rounded-xl bg-black/20 [&>*+*]:border-t [&>*+*]:border-white/6';
const SUBHEADING_CLASS_NAME = 'mx-4.5 mb-1.5 text-[13px] font-semibold tracking-widest text-zinc-400 uppercase';
const MORE_BUTTON_CLASS_NAME = cn(
  FOCUS_RING_CLASS_NAME,
  'mx-2.5 mb-2.5 h-10 w-[calc(100%-1.25rem)] cursor-pointer rounded-[10px] bg-white/6 font-semibold transition-colors hover:bg-white/12',
);

type SideView = 'slots' | 'gear';

type Side = {
  label: string;
  name: string;
  type: MissionGameSide;
  slotsCount: number;
  slots: MissionSlot[];
  weaponry: MissionWeaponry[];
  uniform: MissionVersionScreenshot[];
};

const getSides = (version: MissionVersion, objective?: MissionObjective | null): Side[] => {
  const labels = MissionModel.getMissionSideRoleLabels(objective);
  const uniform = MissionModel.resolveUniformScreenshots(version);
  const getWeaponry = (type: MissionGameSide) => (version.weaponry ?? []).filter(item => item.type === type);

  const sides: Side[] = [
    {
      label: labels.attack,
      name: version.attackSideName,
      type: version.attackSideType,
      slotsCount: version.attackSideSlots,
      slots: version.slots?.attack ?? [],
      weaponry: getWeaponry(version.attackSideType),
      uniform: uniform.attack,
    },
    {
      label: labels.defense,
      name: version.defenseSideName,
      type: version.defenseSideType,
      slotsCount: version.defenseSideSlots,
      slots: version.slots?.defense ?? [],
      weaponry: getWeaponry(version.defenseSideType),
      uniform: uniform.defense,
    },
  ];

  if (version.friendlySideType && version.friendlySideName && version.friendlySideSlots != null) {
    sides.push({
      label: MissionModel.getFriendlySideLabel(objective, version),
      name: version.friendlySideName,
      type: version.friendlySideType,
      slotsCount: version.friendlySideSlots,
      slots: version.slots?.friendly ?? [],
      weaponry: getWeaponry(version.friendlySideType),
      uniform: uniform.friendly,
    });
  }

  return sides;
};

/** Кількість у файлі місії буває порожньою або помилковою. */
const getSlotCount = (count: number | null) => Math.min(99, Math.max(0, Number(count) || 0));

/** Групи йдуть підряд за першою цифрою позивного: Alpha 1-1…1-4, далі Alpha 2-1… */
const groupByPlatoon = (slots: MissionSlot[]) => {
  const groups: { key: string; slots: MissionSlot[] }[] = [];

  for (const slot of slots) {
    const key = slot.callsign?.match(/(\d+)\s*-\s*\d+/)?.[1] ?? '';
    const last = groups.at(-1);

    if (last && last.key === key) last.slots.push(slot);
    else groups.push({ key, slots: [slot] });
  }

  return groups;
};

/** Колонки рядка: спільні для всієї групи, а в старих браузерах без subgrid свої в кожному рядку. */
const SLOT_ROW_CLASS_NAME =
  'col-span-full grid grid-cols-[fit-content(7.5rem)_minmax(0,1fr)_auto] gap-x-2.5 supports-[grid-template-columns:subgrid]:grid-cols-subgrid';

const SlotRows: FC<{ side: Side; slots: MissionSlot[] }> = ({ side, slots }) => (
  <div className="grid gap-1.5 px-2.5 pb-2.5">
    {groupByPlatoon(slots).map((group, groupIndex) => (
      <ul
        key={`${group.key}-${groupIndex}`}
        className={cn(GROUP_CLASS_NAME, 'grid grid-cols-[fit-content(7.5rem)_minmax(0,1fr)_auto] gap-x-2.5')}>
        {group.slots.map((slot, index) => {
          const name = formatSlotName(slot.name) || '—';
          const count = getSlotCount(slot.count);

          return (
            <li
              key={`${slot.callsign}-${index}`}
              title={`${slot.callsign}: ${name}, ${count} ${formatSlotsWord(count)}`}
              className={cn(SLOT_ROW_CLASS_NAME, 'items-center px-3 py-2 leading-tight hover:bg-white/4')}>
              <span className={cn('min-w-15.5 text-sm wrap-break-word', getSideTheme(side.type).text)}>
                {slot.callsign}
              </span>
              <span className="wrap-anywhere">{name}</span>
              <b className="text-right text-lg font-extrabold tabular-nums">{count}</b>
            </li>
          );
        })}
      </ul>
    ))}
  </div>
);

const WeaponryRows: FC<{ side: Side; items: MissionWeaponry[] }> = ({ side, items }) =>
  side.weaponry.length > 0 ? (
    <div>
      <h4 className={SUBHEADING_CLASS_NAME}>Озброєння</h4>
      <ul className={cn(GROUP_CLASS_NAME, 'mx-2.5 mb-2.5')}>
        {items.map((item, index) => (
          <li key={item.id || index} className="flex items-center gap-3 px-3 py-2.25 hover:bg-white/4">
            <span className="min-w-0 flex-1 leading-tight">
              <span className={cn('font-medium wrap-anywhere', MissionModel.sideTypeColors[side.type])}>
                {item.name}
              </span>
              {item.description && (
                <span className="block text-sm leading-snug wrap-anywhere text-zinc-400">{item.description}</span>
              )}
            </span>
            <b className={cn('shrink-0 text-lg font-extrabold tabular-nums', MissionModel.sideTypeColors[side.type])}>
              ×{item.count}
            </b>
          </li>
        ))}
      </ul>
    </div>
  ) : (
    <p className="px-4.5 pb-3 text-zinc-400">Озброєння не додано.</p>
  );

const UniformGrid: FC<{ side: Side; onPreview: (index: number) => void }> = ({ side, onPreview }) =>
  side.uniform.length > 0 ? (
    <div className="pb-2.5">
      <h4 className={SUBHEADING_CLASS_NAME}>Уніформа</h4>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-1.5 px-2.5">
        {side.uniform.map((screenshot, index) => (
          <button
            key={screenshot.id}
            type="button"
            aria-label={`Відкрити фото уніформи ${index + 1}`}
            onClick={() => onPreview(index)}
            className={cn(
              FOCUS_RING_CLASS_NAME,
              'aspect-4/3 cursor-zoom-in overflow-hidden rounded-xl bg-black/30 hover:[&>img]:opacity-85',
            )}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={screenshot.url} alt="" loading="lazy" className="size-full object-cover transition-opacity" />
          </button>
        ))}
      </div>
    </div>
  ) : (
    <p className="px-4.5 pb-3 text-zinc-400">Уніформу не додано.</p>
  );

type MissionSidesProps = { version: MissionVersion; objective?: MissionObjective | null };

/** Склад сторін обраної версії: слоти груп або озброєння з уніформою. */
export const MissionSides: FC<MissionSidesProps> = ({ version, objective }) => {
  const rootRef = useRef<HTMLElement>(null);
  const [preferredView, setPreferredView] = useState<SideView>('slots');
  const [activeSide, setActiveSide] = useState(0);
  const [isSlotsExpanded, setIsSlotsExpanded] = useState(false);
  const [isWeaponryExpanded, setIsWeaponryExpanded] = useState(false);
  const [preview, setPreview] = useState<{ screenshots: MissionVersionScreenshot[]; index: number } | null>(null);

  const sides = getSides(version, objective);
  const totalSlots = MissionModel.getTotalSlots(version);
  const hasSlots = sides.some(side => side.slots.length > 0);
  const gear = getMissionGear(sides);
  const hasGear = gear.hasWeaponry || gear.hasUniform;
  const view: SideView = hasSlots && (preferredView === 'slots' || !hasGear) ? 'slots' : 'gear';
  /** Сторін може стати менше після зміни версії. */
  const activeIndex = Math.min(activeSide, sides.length - 1);

  const views: { value: SideView; label: string }[] = [
    { value: 'slots', label: 'Слоти' },
    { value: 'gear', label: gear.label },
  ];

  /**
   * «Показати все» і «Згорнути» не кидають сторінку: якщо весь блок вміщується під шапкою сайту, він стає по центру,
   * інакше видно якомога більше блока, а натиснута кнопка внизу екрана. Фокус лишається на кнопці.
   */
  const toggle = (event: MouseEvent<HTMLButtonElement>, update: () => void) => {
    const button = event.currentTarget;

    flushSync(update);

    const root = rootRef.current?.getBoundingClientRect();
    const rect = button.getBoundingClientRect();
    if (!root) return;

    const headerOffset = getStickyHeaderOffset();
    const freeSpace = window.innerHeight - headerOffset - root.height;
    const offset = freeSpace >= 16 ? root.top - headerOffset - freeSpace / 2 : rect.bottom + 16 - window.innerHeight;

    window.scrollTo({ top: window.scrollY + offset, behavior: 'instant' });
    button.focus({ preventScroll: true });
  };

  const movePreview = (step: number) =>
    setPreview(
      current =>
        current && {
          ...current,
          index: (current.index + step + current.screenshots.length) % current.screenshots.length,
        },
    );

  return (
    <section ref={rootRef} aria-labelledby="mission-sides" className="mt-7">
      <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-3">
        <div>
          <p className={EYEBROW_CLASS_NAME}>Склад сторін</p>
          <h2 id="mission-sides" className="mt-0.5 text-[1.75rem] leading-tight font-extrabold tracking-tight">
            {totalSlots} {formatSlotsWord(totalSlots)}
          </h2>
        </div>
        {hasSlots && hasGear && (
          <div role="group" aria-label="Що показати" className={cn(SEGMENT_GROUP_CLASS_NAME, 'max-sm:w-full')}>
            {views.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={view === value}
                onClick={() => setPreferredView(value)}
                className={cn(
                  SEGMENT_CLASS_NAME,
                  SEGMENT_PRESSED_CLASS_NAME,
                  'min-h-10 px-2 whitespace-nowrap max-sm:flex-auto sm:px-4',
                )}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {sides.length > 1 && (
        <div role="group" aria-label="Сторона" className={cn(SEGMENT_GROUP_CLASS_NAME, 'mt-3 lg:hidden')}>
          {sides.map((side, index) => (
            <button
              key={side.label}
              type="button"
              aria-pressed={index === activeIndex}
              onClick={() => setActiveSide(index)}
              className={cn(
                SEGMENT_CLASS_NAME,
                'min-h-10.5 flex-1 basis-0 px-1 py-1 leading-tight',
                getSideTheme(side.type).pressed,
              )}>
              {side.label} · {side.slotsCount}
            </button>
          ))}
        </div>
      )}

      {/* Кожна сторона — чотири рядки спільної сітки: шапка, список, уніформа, кнопка «Показати все».
          Тож сусідні картки однакової висоти, а їхні частини й кнопки стоять на одній лінії. */}
      <div className={cn('mt-3 grid gap-x-3', COLUMNS_CLASS_NAME[sides.length])}>
        {sides.map((side, index) => {
          const theme = getSideTheme(side.type);

          return (
            <section
              key={side.label}
              aria-label={`${side.label}: ${side.name}`}
              className={cn(
                CARD_CLASS_NAME,
                'row-span-4 grid min-w-0 grid-rows-subgrid gap-0 overflow-hidden',
                index !== activeIndex && 'max-lg:hidden',
              )}>
              <header
                className={cn(
                  'flex items-start justify-between gap-3 bg-linear-to-b to-transparent px-4 pt-3.5 pb-3',
                  theme.fade,
                )}>
                <h3 className="min-w-0">
                  <span className={cn('block text-sm font-semibold tracking-widest uppercase', theme.text)}>
                    {side.label}
                  </span>
                  <span className="block text-xl leading-tight font-bold wrap-anywhere">{side.name}</span>
                </h3>
                <p className="shrink-0 text-right text-sm leading-tight text-zinc-300">
                  <b className="block text-4xl leading-[0.95] font-extrabold text-white tabular-nums">
                    {side.slotsCount}
                  </b>
                  {formatSlotsWord(side.slotsCount)}
                </p>
              </header>

              {view === 'slots' ? (
                <>
                  {side.slots.length > 0 ? (
                    <SlotRows side={side} slots={isSlotsExpanded ? side.slots : side.slots.slice(0, VISIBLE_SLOTS)} />
                  ) : (
                    <p className="px-4.5 pb-3 text-zinc-400">Слоти не додано.</p>
                  )}
                  <div />
                  {side.slots.length > VISIBLE_SLOTS ? (
                    <button
                      type="button"
                      aria-expanded={isSlotsExpanded}
                      onClick={event => toggle(event, () => setIsSlotsExpanded(!isSlotsExpanded))}
                      className={cn(MORE_BUTTON_CLASS_NAME, 'self-end')}>
                      {isSlotsExpanded ? 'Згорнути' : `Показати всі групи (${side.slots.length})`}
                    </button>
                  ) : (
                    <div />
                  )}
                </>
              ) : (
                <>
                  <WeaponryRows
                    side={side}
                    items={isWeaponryExpanded ? side.weaponry : side.weaponry.slice(0, VISIBLE_WEAPONRY)}
                  />
                  <UniformGrid
                    side={side}
                    onPreview={screenshotIndex => setPreview({ screenshots: side.uniform, index: screenshotIndex })}
                  />
                  {side.weaponry.length > VISIBLE_WEAPONRY ? (
                    <button
                      type="button"
                      aria-expanded={isWeaponryExpanded}
                      onClick={event => toggle(event, () => setIsWeaponryExpanded(!isWeaponryExpanded))}
                      className={cn(MORE_BUTTON_CLASS_NAME, 'self-end')}>
                      {isWeaponryExpanded ? 'Згорнути' : `Показати все озброєння (${side.weaponry.length})`}
                    </button>
                  ) : (
                    <div />
                  )}
                </>
              )}
            </section>
          );
        })}
      </div>

      <ScreenshotPreviewDialog
        open={preview !== null}
        onOpenChange={open => !open && setPreview(null)}
        imageUrl={preview?.screenshots[preview.index]?.url ?? null}
        canNavigate={(preview?.screenshots.length ?? 0) > 1}
        onPrevious={() => movePreview(-1)}
        onNext={() => movePreview(1)}
      />
    </section>
  );
};
