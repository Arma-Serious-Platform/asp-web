import { FC, MouseEvent, useState } from 'react';
import { flushSync } from 'react-dom';

import { formatSlotName } from '@/entities/mission/mission-slots';
import { GameSide } from '@/entities/weekend/weekend-games';
import { MissionGameSide, MissionSlot } from '@/shared/sdk/types';
import {
  BLOCK_CLASS_NAME,
  CARD_CLASS_NAME,
  FOCUS_RING_CLASS_NAME,
  getSideTheme,
  SEGMENT_CLASS_NAME,
  SEGMENT_GROUP_CLASS_NAME,
} from '@/shared/ui/design-system';
import { ScreenshotPreviewDialog } from '@/shared/ui/moleculas/screenshot-preview-dialog';
import { cn } from '@/shared/utils/cn';

const VISIBLE_ROWS = 8;
/** Група рядків на темнішій підкладці, між рядками тонкі лінії. */
const GROUP_CLASS_NAME = 'overflow-hidden rounded-xl bg-black/20 [&>*+*]:border-t [&>*+*]:border-white/6';

/** Дрібний текст кольору фракції: світліший за основний, щоб легко читався. */
export const FACTION_TEXT_CLASS_NAME: Record<MissionGameSide, string> = {
  BLUE: 'text-blue-400',
  RED: 'text-red-400',
  GREEN: 'text-green-400',
};

/** Сітка карток фракцій: дві поруч із планшета, три — на комп'ютері. */
export const getFactionGridClassName = (count: number) =>
  cn(
    'grid grid-cols-[minmax(0,1fr)] gap-2 md:grid-cols-2 md:gap-3',
    count === 3 && 'md:max-lg:[&>:last-child]:col-span-full lg:grid-cols-3',
  );

/** Кількість у файлі місії буває порожньою або помилковою. */
const getSlotCount = (count: number | null) => Math.min(99, Math.max(0, Number(count) || 0));

/** `Командир відділення @Альфа 1-1 | 72 ОМБр | БМП-2` → роль окремо, підрозділ і техніка окремо. */
const getSlotParts = (slot: MissionSlot) => {
  const [role = '', ...details] = formatSlotName(slot.name)
    .split('|')
    .map(part => part.trim())
    .filter(Boolean);

  return { role: role.replace(/\s*@.*$/, '') || '—', details: details.join(' · ') };
};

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

const SlotRows: FC<{ side: GameSide; limit: number }> = ({ side, limit }) => (
  <div className="grid gap-1.5">
    {groupByPlatoon(side.slots.slice(0, limit)).map((group, groupIndex) => (
      <ul key={`${group.key}-${groupIndex}`} className={GROUP_CLASS_NAME}>
        {group.slots.map((slot, index) => {
          const { role, details } = getSlotParts(slot);

          return (
            <li
              key={`${slot.callsign}-${index}`}
              className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-2.5 px-3 py-2 leading-tight hover:bg-white/4">
              <span className={cn('text-[15px] font-semibold wrap-anywhere', FACTION_TEXT_CLASS_NAME[side.type])}>
                {slot.callsign}
              </span>
              <span className="font-medium wrap-anywhere">
                {role}
                {details && <span className="mt-0.5 block text-sm font-normal text-zinc-300">{details}</span>}
              </span>
              <b className="text-lg font-extrabold tabular-nums">{getSlotCount(slot.count)}</b>
            </li>
          );
        })}
      </ul>
    ))}
  </div>
);

const WeaponryRows: FC<{ side: GameSide; limit: number }> = ({ side, limit }) => (
  <ul className={GROUP_CLASS_NAME}>
    {side.weaponry.slice(0, limit).map((item, index) => (
      <li key={item.id || index} className="flex items-center gap-3 px-3 py-2.25 leading-tight hover:bg-white/4">
        <span className="min-w-0 flex-1 font-medium wrap-anywhere">
          {item.name}
          {item.description && <span className="block text-sm font-normal text-zinc-300">{item.description}</span>}
        </span>
        <b className={cn('text-lg font-extrabold tabular-nums', FACTION_TEXT_CLASS_NAME[side.type])}>×{item.count}</b>
      </li>
    ))}
  </ul>
);

const UniformGrid: FC<{ side: GameSide }> = ({ side }) => {
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const count = side.uniform.length;
  const move = (step: number) =>
    setPreviewIndex(current => (current === null ? null : (current + step + count) % count));

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(9.375rem,100%),1fr))] gap-1.5">
      {side.uniform.map((screenshot, index) => (
        <button
          key={screenshot.id}
          type="button"
          aria-label={`Відкрити фото уніформи ${side.name}, ${index + 1}`}
          onClick={() => setPreviewIndex(index)}
          className={cn(
            FOCUS_RING_CLASS_NAME,
            'aspect-4/3 cursor-zoom-in overflow-hidden rounded-xl bg-black/30 hover:[&>img]:opacity-85',
          )}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={screenshot.url} alt="" loading="lazy" className="size-full object-cover transition-opacity" />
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

export type FactionView = 'slots' | 'weaponry' | 'uniform';

const VIEWS: Record<FactionView, { empty: string; expand?: string }> = {
  slots: { empty: 'Слоти для цієї версії місії не додано.', expand: 'Показати всі групи' },
  weaponry: { empty: 'Озброєння не додано.', expand: 'Показати все озброєння' },
  uniform: { empty: 'Уніформу не додано.' },
};

type GameFactionsProps = {
  sides: GameSide[];
  view: FactionView;
  /** Фракція, відкрита на телефоні спочатку. */
  initialKey: GameSide['key'];
};

/** Слоти, озброєння або уніформа кожної фракції: на телефоні одна з перемикачем, далі всі поруч. */
export const GameFactions: FC<GameFactionsProps> = ({ sides, view, initialKey }) => {
  const [activeKey, setActiveKey] = useState(initialKey);
  const [isExpanded, setIsExpanded] = useState(false);
  const { empty, expand } = VIEWS[view];

  if (sides.every(side => side[view].length === 0)) return <p className={BLOCK_CLASS_NAME}>{empty}</p>;

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    const top = button.getBoundingClientRect().top;

    flushSync(() => setIsExpanded(!isExpanded));

    // Після згортання натиснута кнопка лишається там, де була на екрані.
    if (isExpanded) window.scrollBy({ top: button.getBoundingClientRect().top - top, behavior: 'instant' });
  };

  return (
    <>
      <div role="group" aria-label="Фракція" className={cn(SEGMENT_GROUP_CLASS_NAME, 'mb-2 md:hidden')}>
        {sides.map(side => (
          <button
            key={side.key}
            type="button"
            aria-pressed={side.key === activeKey}
            onClick={() => setActiveKey(side.key)}
            className={cn(
              SEGMENT_CLASS_NAME,
              'min-h-11 min-w-0 flex-1 basis-0 px-2 py-1 leading-tight wrap-anywhere',
              getSideTheme(side.type).pressed,
            )}>
            {side.name}
          </button>
        ))}
      </div>

      <div className={getFactionGridClassName(sides.length)}>
        {sides.map(side => {
          const count = side[view].length;
          const isLong = Boolean(expand) && count > VISIBLE_ROWS;
          const limit = isLong && !isExpanded ? VISIBLE_ROWS : count;

          return (
            <section
              key={side.key}
              aria-label={side.name}
              className={cn(
                CARD_CLASS_NAME,
                'flex min-w-0 flex-col gap-2.5 p-2.5',
                side.key !== activeKey && 'max-md:hidden',
              )}>
              {count === 0 && <p className="p-2 text-zinc-400">Нічого не додано.</p>}
              {count > 0 && view === 'slots' && <SlotRows side={side} limit={limit} />}
              {count > 0 && view === 'weaponry' && <WeaponryRows side={side} limit={limit} />}
              {count > 0 && view === 'uniform' && <UniformGrid side={side} />}
              {isLong && (
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={toggle}
                  className={cn(
                    FOCUS_RING_CLASS_NAME,
                    'mt-auto h-11 shrink-0 cursor-pointer rounded-[10px] bg-white/6 font-semibold transition-colors hover:bg-white/12 sm:h-10',
                  )}>
                  {isExpanded ? 'Згорнути' : `${expand} (${count})`}
                </button>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
};
