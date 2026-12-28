import { formatSlotName } from '@/entities/mission/mission-slots';
import { formatDayWithYear, GameSide, getDaysUntil, getGameSides } from '@/entities/weekend/weekend-games';
import {
  Game,
  HeadquartersGamePlan,
  HeadquartersGamePlanListGame,
  HeadquartersGamePlanListItem,
  HeadquartersSlot,
  MissionVersionSlots,
} from '@/shared/sdk/types';
import { formatGameDate, toGameDate } from '@/shared/utils/date';

/** Повний план: гра, місія та слоти. */
export type HqPlan = HeadquartersGamePlan & { game: Game };
/** План у списку: без слотів і версії місії. */
export type HqPlanListItem = HeadquartersGamePlanListItem & { game: HeadquartersGamePlanListGame };

export const isFullPlan = (plan: HeadquartersGamePlan): plan is HqPlan => Boolean(plan.game);

export const isListedPlan = (plan: HeadquartersGamePlanListItem): plan is HqPlanListItem => Boolean(plan.game);

export const isPastPlan = (plan: { game: { date: string } }) => getDaysUntil(plan.game.date) < 0;

export const getPlanName = ({ game }: HqPlanListItem | HqPlan): string =>
  game.mission?.name || `Гра ${game.position + 1}`;

const comparePlans = (a: HqPlanListItem, b: HqPlanListItem) =>
  toGameDate(a.game.date).valueOf() - toGameDate(b.game.date).valueOf() || a.game.position - b.game.position;

export type PlanGroup = { key: string; plans: HqPlanListItem[] };

const groupPlans = (plans: HqPlanListItem[], getKey: (date: string) => string): PlanGroup[] => {
  const groups = new Map<string, HqPlanListItem[]>();

  for (const plan of [...plans].sort(comparePlans)) {
    const key = getKey(plan.game.date);
    groups.set(key, [...(groups.get(key) ?? []), plan]);
  }

  return [...groups.entries()].map(([key, items]) => ({ key, plans: items }));
};

export const groupByDay = (plans: HqPlanListItem[]) => groupPlans(plans, date => toGameDate(date).format('YYYY-MM-DD'));

/** Тиждень починається з понеділка: ігри п'ятниці та неділі одного анонсу йдуть разом. */
export const groupByWeek = (plans: HqPlanListItem[]) =>
  groupPlans(plans, date => {
    const day = toGameDate(date);
    return day.subtract((day.day() + 6) % 7, 'day').format('YYYY-MM-DD');
  });

/** «25 та 27 грудня», «30 жовтня та 1 листопада». */
export const formatPlanDates = (plans: HqPlanListItem[]) => {
  const first = plans[0].game.date;
  const last = plans[plans.length - 1].game.date;

  if (toGameDate(first).isSame(toGameDate(last), 'day')) return formatDayWithYear(last);

  const isSameMonth = toGameDate(first).isSame(toGameDate(last), 'month');
  return `${formatGameDate(first, isSameMonth ? 'D' : 'D MMMM')} та ${formatDayWithYear(last)}`;
};

export type PlanSides = {
  /** Фракція, за яку грає сторона плану. */
  own: GameSide;
  /** Союзники, слоти яких розподіляє той самий план. */
  ally?: GameSide;
  enemy: GameSide;
  enemyAlly?: GameSide;
};

/** Сторони гри з погляду плану. Слоти місії приходять окремо, бо план їх не містить. */
export const getPlanSides = (plan: HqPlan, slots?: MissionVersionSlots): PlanSides => {
  const sides = getGameSides({ ...plan.game, missionVersion: { ...plan.game.missionVersion, slots } });
  const [attack, defense] = sides;
  const isDefense = Boolean(plan.side && defense.rotation?.id === plan.side.id);
  const own = isDefense ? defense : attack;
  const enemy = isDefense ? attack : defense;
  const friendly = sides.find(side => side.key === 'friendly');

  return {
    own,
    enemy,
    ally: friendly?.helps === own.key ? friendly : undefined,
    enemyAlly: friendly?.helps === enemy.key ? friendly : undefined,
  };
};

/** Кількість у файлі місії буває порожньою або помилковою. */
export const getSeats = (count: number | null) => Math.min(99, Math.max(0, Number(count) || 0));

export const countSeats = (slots: HeadquartersSlot[]) => slots.reduce((sum, slot) => sum + getSeats(slot.slotCount), 0);

export const isTaken = (slot: HeadquartersSlot) => slot.assignedSquads.length > 0;

export const countTakenSeats = (slots: HeadquartersSlot[]) => countSeats(slots.filter(isTaken));

export const hasSquad = (squads: { id: string }[], squadId?: string) => squads.some(squad => squad.id === squadId);

/** Скільки груп і місць уже отримав загін. */
export const getSquadLoad = (slots: HeadquartersSlot[], squadId: string) => {
  const own = slots.filter(slot => hasSquad(slot.assignedSquads, squadId));

  return { groups: own.length, seats: countSeats(own) };
};

/** `Командир відділення @Альфа 1-1 | 72 ОМБр | БМП-2` → роль окремо, підрозділ і техніка окремо. */
export const getSlotParts = (...names: (string | null | undefined)[]) => {
  const [role = '', ...details] = formatSlotName(names.filter(Boolean).join(' | '))
    .split('|')
    .map(part => part.trim())
    .filter(Boolean);

  return { role: role.replace(/\s*@.*$/, '') || '—', details: details.join(' · ') };
};
