import { isAxiosError } from 'axios';
import { makeAutoObservable, runInAction } from 'mobx';

import { newsApi } from '@/shared/sdk';
import { News } from '@/shared/sdk/news/news.schemas';

const OTHER_NEWS_COUNT = 4;

export type NewsPageStatus = 'loading' | 'ready' | 'notFound' | 'error';

class PublicNewsPageState {
  current: News | null = null;

  private newsId: string | null = null;
  private status: NewsPageStatus = 'loading';

  /** Найсвіжіші новини, серед них може бути й відкрита. null — ще не завантажені. */
  private latest: News[] | null = null;
  private latestTotal = 0;

  constructor() {
    makeAutoObservable(this);
  }

  /** До першого запиту стан ще зберігає попередню новину, тож для іншої адреси це завантаження. */
  getStatus = (id: string): NewsPageStatus => (this.newsId === id ? this.status : 'loading');

  get areOthersLoading() {
    return this.latest === null;
  }

  get others() {
    return (this.latest ?? []).filter(news => news.id !== this.newsId).slice(0, OTHER_NEWS_COUNT);
  }

  get hasMoreNews() {
    const otherTotal = this.current ? this.latestTotal - 1 : this.latestTotal;

    return otherTotal > this.others.length;
  }

  load = async (id: string) => {
    this.newsId = id;
    this.status = 'loading';
    this.current = null;

    await Promise.all([this.loadCurrent(id), this.loadLatest()]);
  };

  private loadCurrent = async (id: string) => {
    try {
      const { data } = await newsApi.findNewsById(id);

      this.finish(id, 'ready', data);
    } catch (error) {
      const isNotFound = isAxiosError(error) && error.response?.status === 404;
      if (!isNotFound) console.error(error);

      this.finish(id, isNotFound ? 'notFound' : 'error');
    }
  };

  /** Поки новина завантажувалась, могли відкрити іншу. Тоді відповідь уже не потрібна. */
  private finish = (id: string, status: NewsPageStatus, news: News | null = null) => {
    if (this.newsId !== id) return;

    this.status = status;
    this.current = news;
  };

  /** Інші новини другорядні: якщо вони не завантажились, показуємо сторінку без них. */
  private loadLatest = async () => {
    try {
      const { data } = await newsApi.findNews({ take: OTHER_NEWS_COUNT + 1, skip: 0 });

      runInAction(() => {
        this.latest = data.data;
        this.latestTotal = data.total;
      });
    } catch (error) {
      console.error(error);

      runInAction(() => {
        this.latest ??= [];
      });
    }
  };
}

export const publicNewsPageState = new PublicNewsPageState();
