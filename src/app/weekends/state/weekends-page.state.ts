import { makeAutoObservable, runInAction } from 'mobx';

import {
  getLastGameTime,
  getNearestWeekend,
  getNextGameTime,
  isUpcomingWeekend,
} from '@/entities/weekend/weekend-games';
import { newsApi, weekendsApi } from '@/shared/sdk';
import { News } from '@/shared/sdk/news/news.schemas';
import { Weekend } from '@/shared/sdk/types';
import { Loader } from '@/shared/state/loader';
import { upcomingGamesState } from '@/widgets/layout/header/state/upcoming-games.state';

const WEEKENDS_PAGE_SIZE = 5;
const NEWS_PREVIEW_SIZE = 4;
const NEWS_PAGE_SIZE = 10;

const mergeById = <T extends { id: string }>(...lists: T[][]): T[] => [
  ...new Map(lists.flat().map(item => [item.id, item])).values(),
];

class WeekendsPageState {
  status: 'loading' | 'ready' | 'error' = 'loading';

  /** Сторінки загального списку. Довжина — зсув для наступної. */
  private listed: Weekend[] = [];
  private listedTotal = 0;
  /** Анонс за посиланням, якщо його немає серед завантажених. */
  private linked: Weekend | null = null;

  news: News[] = [];
  private newsTotal = 0;

  weekendsLoader = new Loader();
  newsLoader = new Loader();

  constructor() {
    makeAutoObservable(this);
  }

  private get weekends() {
    return mergeById(this.linked ? [this.linked] : [], this.listed, upcomingGamesState.weekends).filter(
      weekend => weekend.games?.length,
    );
  }

  get nearest() {
    return getNearestWeekend(this.weekends);
  }

  private get others() {
    return this.weekends.filter(weekend => weekend.id !== this.nearest?.id);
  }

  /** Анонси після найближчого, якщо їх уже опублікували. */
  get later() {
    return this.others.filter(isUpcomingWeekend).sort((a, b) => getNextGameTime(a) - getNextGameTime(b));
  }

  get past() {
    return this.others
      .filter(weekend => !isUpcomingWeekend(weekend))
      .sort((a, b) => getLastGameTime(b) - getLastGameTime(a));
  }

  get canLoadMoreWeekends() {
    return this.listed.length < this.listedTotal;
  }

  get canLoadMoreNews() {
    return this.news.length < this.newsTotal;
  }

  findByGame = (gameId: string) => this.weekends.find(weekend => weekend.games?.some(game => game.id === gameId));

  private hasWeekend = (id: string) => this.weekends.some(weekend => weekend.id === id);

  load = async (linkedWeekendId?: string) => {
    if (this.status === 'error') this.status = 'loading';

    const [weekends] = await Promise.allSettled([
      weekendsApi.findWeekends({ published: true, take: WEEKENDS_PAGE_SIZE, skip: 0 }),
      upcomingGamesState.load(),
      this.loadNews(),
    ]);

    if (weekends.status === 'fulfilled') {
      runInAction(() => {
        this.listed = weekends.value.data.data;
        this.listedTotal = weekends.value.data.total;
      });
    }

    if (linkedWeekendId && !this.hasWeekend(linkedWeekendId)) await this.loadLinked(linkedWeekendId);

    runInAction(() => {
      this.status = weekends.status === 'fulfilled' || this.weekends.length > 0 ? 'ready' : 'error';
    });
  };

  private loadLinked = async (id: string) => {
    try {
      const { data } = await weekendsApi.findWeekendById(id);

      runInAction(() => {
        // Один анонс API віддає інакше, ніж список: місія лежить усередині версії.
        this.linked = {
          ...data,
          games: data.games?.map(game => ({ ...game, mission: game.mission ?? game.missionVersion?.mission })),
        };
      });
    } catch {
      // Анонс видалили або ще не опублікували — показуємо сторінку без нього.
    }
  };

  /** Новини другорядні: якщо вони не завантажились, анонси все одно показуємо. */
  private loadNews = async () => {
    const { data } = await newsApi.findNews({ take: NEWS_PREVIEW_SIZE, skip: 0 });

    runInAction(() => {
      this.news = data.data;
      this.newsTotal = data.total;
    });
  };

  loadMoreWeekends = async () => {
    if (this.weekendsLoader.isLoading) return;

    try {
      this.weekendsLoader.start();
      const { data } = await weekendsApi.findWeekends({
        published: true,
        take: WEEKENDS_PAGE_SIZE,
        skip: this.listed.length,
      });

      runInAction(() => {
        this.listed = [...this.listed, ...data.data];
        this.listedTotal = data.data.length ? data.total : this.listed.length;
      });
    } finally {
      this.weekendsLoader.stop();
    }
  };

  loadMoreNews = async () => {
    if (this.newsLoader.isLoading) return;

    try {
      this.newsLoader.start();
      const { data } = await newsApi.findNews({ take: NEWS_PAGE_SIZE, skip: this.news.length });

      runInAction(() => {
        this.news = mergeById(this.news, data.data);
        this.newsTotal = data.data.length ? data.total : this.news.length;
      });
    } finally {
      this.newsLoader.stop();
    }
  };
}

export const weekendsPageState = new WeekendsPageState();
