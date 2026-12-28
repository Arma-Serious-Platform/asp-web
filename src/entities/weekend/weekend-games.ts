import dayjs from 'dayjs';

import { MissionModel } from '@/entities/mission/mission.model';
import {
  Game,
  MissionGameSide,
  MissionSlot,
  MissionVersionScreenshot,
  MissionWeaponry,
  Weekend,
} from '@/shared/sdk/types';
import { formatGameDate, toGameDate } from '@/shared/utils/date';
import { plural } from '@/shared/utils/plural';

type MainSideKey = 'attack' | 'defense';

export type GameSide = {
  key: MainSideKey | 'friendly';
  /** Для союзників: фракція, якій вони допомагають. */
  helps?: MainSideKey;
  role: string;
  name: string;
  /** Колір фракції в місії. */
  type: MissionGameSide;
  slotsCount: number;
  slots: MissionSlot[];
  weaponry: MissionWeaponry[];
  uniform: MissionVersionScreenshot[];
  /** Сторона ротації, яка грає за цю фракцію. */
  rotation?: Game['attackSide'];
};

export const getGameSides = ({ mission, missionVersion: version, attackSide, defenseSide }: Game): GameSide[] => {
  const roles = MissionModel.getMissionSideRoleLabels(mission?.missionObjective);
  const uniform = MissionModel.resolveUniformScreenshots(version);
  const getWeaponry = (type: MissionGameSide) => (version.weaponry ?? []).filter(item => item.type === type);

  const sides: GameSide[] = [
    {
      key: 'attack',
      role: roles.attack,
      name: version.attackSideName,
      type: version.attackSideType,
      slotsCount: version.attackSideSlots,
      slots: version.slots?.attack ?? [],
      weaponry: getWeaponry(version.attackSideType),
      uniform: uniform.attack,
      rotation: attackSide,
    },
    {
      key: 'defense',
      role: roles.defense,
      name: version.defenseSideName,
      type: version.defenseSideType,
      slotsCount: version.defenseSideSlots,
      slots: version.slots?.defense ?? [],
      weaponry: getWeaponry(version.defenseSideType),
      uniform: uniform.defense,
      rotation: defenseSide,
    },
  ];

  if (version.friendlySideType && version.friendlySideName && version.friendlySideSlots != null) {
    const helps = version.friendlyTo === version.attackSideType ? 'attack' : 'defense';

    sides.push({
      key: 'friendly',
      helps,
      role: MissionModel.getFriendlySideLabel(mission?.missionObjective, version),
      name: version.friendlySideName,
      type: version.friendlySideType,
      slotsCount: version.friendlySideSlots,
      slots: version.slots?.friendly ?? [],
      weaponry: getWeaponry(version.friendlySideType),
      uniform: uniform.friendly,
      rotation: helps === 'attack' ? attackSide : defenseSide,
    });
  }

  return sides;
};

export const getGameName = (game: Game): string => game.mission?.name || `Гра ${game.position + 1}`;

/** Дата гри — календарний день без часу, тож порівнюємо дні, а не моменти. Минулі ігри мають від'ємне число. */
export const getDaysUntil = (date: string) =>
  toGameDate(date)
    .startOf('day')
    .diff(toGameDate(dayjs().format('YYYY-MM-DD')), 'day');

export const isUpcomingGame = (game: Game) => getDaysUntil(game.date) >= 0;

export const formatDaysUntil = (date: string) => {
  const days = getDaysUntil(date);

  if (days < 0) return '';
  if (days === 0) return 'сьогодні';
  if (days === 1) return 'завтра';
  return `через ${days} ${plural(days, 'день', 'дні', 'днів')}`;
};

/** «П'ятниця, 18 грудня». */
export const formatGameDay = (date: string) => {
  const text = formatGameDate(date, 'dddd, D MMMM');

  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** «1 грудня», а для інших років «1 грудня 2025». */
export const formatDayWithYear = (date: string) =>
  formatGameDate(date, toGameDate(date).year() === dayjs().year() ? 'D MMMM' : 'D MMMM YYYY');

export type NumberedGame = { game: Game; number: number };

/** Ігри анонсу по порядку, з номерами від одиниці. */
export const getNumberedGames = (weekend?: Weekend | null): NumberedGame[] =>
  [...(weekend?.games ?? [])]
    .sort((a, b) => a.position - b.position)
    .map((game, index) => ({ game, number: index + 1 }));

export const groupByDay = (items: NumberedGame[]) => {
  const days = new Map<string, NumberedGame[]>();

  for (const item of items) {
    const day = toGameDate(item.game.date).format('YYYY-MM-DD');
    days.set(day, [...(days.get(day) ?? []), item]);
  }

  return [...days.entries()].map(([date, games]) => ({ date, games })).sort((a, b) => a.date.localeCompare(b.date));
};

/** «11 та 13 грудня», «11, 12 та 13 грудня», «27 листопада та 1 грудня». */
export const formatWeekendDates = (weekend: Weekend) => {
  const days = groupByDay(getNumberedGames(weekend)).map(day => day.date);
  const last = days.pop();

  if (!last) return weekend.name;
  if (!days.length) return formatDayWithYear(last);

  // Місяць пишемо лише там, де він змінюється.
  const previous = days.map((day, index) => {
    const isSameMonth = day.slice(0, 7) === (days[index + 1] ?? last).slice(0, 7);
    return formatGameDate(day, isSameMonth ? 'D' : 'D MMMM');
  });
  return `${previous.join(', ')} та ${formatDayWithYear(last)}`;
};

/** Найближча майбутня гра анонсу. `Infinity`, якщо всі ігри вже пройшли. */
export const getNextGameTime = (weekend: Weekend) =>
  Math.min(...(weekend.games ?? []).filter(isUpcomingGame).map(game => toGameDate(game.date).valueOf()));

export const getLastGameTime = (weekend: Weekend) =>
  Math.max(0, ...(weekend.games ?? []).map(game => toGameDate(game.date).valueOf()));

export const isUpcomingWeekend = (weekend: Weekend) => Number.isFinite(getNextGameTime(weekend));

/** Анонс із найближчою грою, а якщо нових немає — останній проведений. */
export const getNearestWeekend = (weekends: Weekend[]): Weekend | undefined => {
  const withGames = weekends.filter(weekend => weekend.games?.length);
  const upcoming = withGames.filter(isUpcomingWeekend);

  return upcoming.length
    ? upcoming.sort((a, b) => getNextGameTime(a) - getNextGameTime(b))[0]
    : withGames.sort((a, b) => getLastGameTime(b) - getLastGameTime(a))[0];
};
