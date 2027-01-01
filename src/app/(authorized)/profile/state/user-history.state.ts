import { Loader } from '@/shared/state/loader';
import { usersApi } from '@/shared/sdk';
import { UserHistoryEvent, UserHistoryEventType } from '@/shared/sdk/types';
import { makeAutoObservable, runInAction } from 'mobx';
import toast from 'react-hot-toast';

export class UserHistoryState {
  constructor() {
    makeAutoObservable(this);
  }

  loader = new Loader(true);

  events: UserHistoryEvent[] = [];

  private userId: string | null = null;
  private lastRequestId = 0;

  /** The API gives the sign-up date of other players only as the first event of their history. */
  get signedUpAt() {
    return this.events.find(event => event.type === UserHistoryEventType.SIGN_UP)?.createdAt ?? null;
  }

  async load(userId: string) {
    const requestId = ++this.lastRequestId;

    // Do not show the previous player's history while another one is loading.
    if (this.userId !== userId) this.events = [];
    this.userId = userId;
    // Лічильник запущено ще до першого запиту, а застарілий запит його не зупиняє.
    if (!this.loader.isLoading) this.loader.start();

    try {
      const { data } = await usersApi.findUserHistory(userId);
      if (requestId !== this.lastRequestId) return;
      runInAction(() => {
        this.events = data;
      });
    } catch (error) {
      if (requestId !== this.lastRequestId) return;
      console.error(error);
      toast.error('Не вдалося завантажити історію користувача');
    } finally {
      if (requestId === this.lastRequestId) this.loader.stop();
    }
  }
}
