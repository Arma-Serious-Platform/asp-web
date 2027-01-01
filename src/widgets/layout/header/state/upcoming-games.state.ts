import dayjs from 'dayjs';
import { makeAutoObservable, runInAction } from 'mobx';

import { getNearestWeekend, getNumberedGames, isUpcomingGame, NumberedGame } from '@/entities/weekend/weekend-games';
import { weekendsApi } from '@/shared/sdk';
import { Weekend } from '@/shared/sdk/types';

export class UpcomingGamesState {
  weekends: Weekend[] = [];
  isLoaded = false;
  private request: Promise<void> | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  /** Анонс, у якого найближча гра сьогодні або пізніше. */
  get weekend(): Weekend | null {
    return getNearestWeekend(this.weekends) ?? null;
  }

  /** Ігри найближчого анонсу, які ще попереду, з їхніми номерами в анонсі. */
  get games(): NumberedGame[] {
    return getNumberedGames(this.weekend).filter(({ game }) => isUpcomingGame(game));
  }

  private fetch = async () => {
    try {
      // Лише анонси з майбутніми іграми: увесь архів для меню не потрібен.
      const { data } = await weekendsApi.findWeekends({
        published: true,
        dateFrom: dayjs().format('YYYY-MM-DD'),
        take: 10,
      });

      runInAction(() => {
        this.weekends = data.data;
      });
    } catch (error) {
      console.error(error);
    } finally {
      runInAction(() => {
        this.isLoaded = true;
        this.request = null;
      });
    }
  };

  /** Свіжі дані. Якщо запит уже виконується, чекаємо на нього, а не шлемо другий. */
  load = () => (this.request ??= this.fetch());

  /** Завантажує анонси один раз за сесію сторінки (стан спільний для шапки й меню). */
  init = async () => {
    if (!this.isLoaded) await this.load();
  };
}

export const upcomingGamesState = new UpcomingGamesState();
