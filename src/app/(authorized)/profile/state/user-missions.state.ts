import { missionsApi } from '@/shared/sdk';
import { Mission } from '@/shared/sdk/types';
import { makeAutoObservable, runInAction } from 'mobx';

const MISSIONS_PREVIEW_LIMIT = 3;

/** The latest missions where the player is the author or a coauthor. */
export class UserMissionsState {
  constructor() {
    makeAutoObservable(this);
  }

  missions: Mission[] = [];
  total = 0;

  private userId: string | null = null;

  load = async (userId: string) => {
    if (this.userId !== userId) {
      this.missions = [];
      this.total = 0;
    }
    this.userId = userId;

    try {
      const { data } = await missionsApi.findMissions({ authorId: userId, take: MISSIONS_PREVIEW_LIMIT, skip: 0 });
      if (this.userId !== userId) return;
      runInAction(() => {
        this.missions = data.data;
        this.total = data.total;
      });
    } catch (error) {
      // The block is an addition to the profile, so the page stays usable without it.
      console.error(error);
    }
  };
}
