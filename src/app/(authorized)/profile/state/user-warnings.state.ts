import { usersApi } from '@/shared/sdk';
import { UserWarning } from '@/shared/sdk/types';
import { isAxiosError } from 'axios';
import { makeAutoObservable, runInAction } from 'mobx';

/** Active warnings of another player, for those who moderate players. */
export class UserWarningsState {
  constructor() {
    makeAutoObservable(this);
  }

  warnings: UserWarning[] = [];
  failed = false;

  private userId: string | null = null;
  private lastRequestId = 0;

  reset = () => {
    this.lastRequestId += 1;
    this.userId = null;
    this.warnings = [];
    this.failed = false;
  };

  load = async (userId: string) => {
    if (this.userId !== userId) this.reset();
    this.userId = userId;
    const requestId = ++this.lastRequestId;

    try {
      const { data } = await usersApi.findUserWarnings(userId);
      if (requestId !== this.lastRequestId) return;
      runInAction(() => {
        this.warnings = data;
        this.failed = false;
      });
    } catch (error) {
      if (requestId !== this.lastRequestId) return;
      // The API refuses with 400 when the player has the same or a higher role: there is nothing to show then.
      const isRefused = isAxiosError(error) && [400, 403].includes(error.response?.status ?? 0);
      if (!isRefused) console.error(error);
      runInAction(() => {
        this.warnings = [];
        this.failed = !isRefused;
      });
    }
  };
}
