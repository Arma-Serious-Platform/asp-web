import { SidesState } from '@/entities/side/side-list.state';
import { SquadModel } from '@/entities/squad/squad.model';
import { squadsApi } from '@/shared/sdk';
import { SideType } from '@/shared/sdk/types';
import { Pagination } from '@/shared/state/pagination';
import { makeAutoObservable, runInAction } from 'mobx';

class SquadsPageState {
  constructor() {
    makeAutoObservable(this);
  }

  squads = new Pagination({
    api: squadsApi.findSquads,
    Model: SquadModel,
  });

  sides = new SidesState();

  /** Чи завершилось перше завантаження: до нього не можна казати, що загонів немає. */
  isLoaded = false;

  init = async () => {
    await Promise.all([this.squads.loadAll(), this.sides.pagination.loadAll()]);

    runInAction(() => {
      this.isLoaded = true;
    });
  };

  get blueSide() {
    return this.sides.pagination.data.find(side => side.data.type === SideType.BLUE);
  }

  get redSide() {
    return this.sides.pagination.data.find(side => side.data.type === SideType.RED);
  }

  get blueSquads() {
    return this.getSideSquads(SideType.BLUE);
  }

  get redSquads() {
    return this.getSideSquads(SideType.RED);
  }

  get unassignedSquads() {
    return this.getSideSquads(SideType.UNASSIGNED);
  }

  /** Порядок, у якому загони показані на сторінці. */
  get orderedSquads() {
    return [...this.blueSquads, ...this.redSquads, ...this.unassignedSquads];
  }

  get totalStats() {
    return {
      total: this.orderedSquads.length,
      recruiting: this.orderedSquads.filter(squad => squad.data.recruiting).length,
      active: this.getSideSquadStats(this.orderedSquads).active,
    };
  }

  get blueStats() {
    return this.getSideSquadStats(this.blueSquads);
  }

  get redStats() {
    return this.getSideSquadStats(this.redSquads);
  }

  private getSideSquads = (sideType: SideType) =>
    this.squads.data
      .filter(squad => squad.sideType === sideType)
      .sort((a, b) => (b.data.activeCount ?? 0) - (a.data.activeCount ?? 0));

  private getSideSquadStats = (squads: SquadModel[]) => {
    return squads.reduce(
      (stats, squad) => ({
        active: stats.active + (squad.data.activeCount ?? 0),
        total: stats.total + squad.membersCount,
      }),
      { active: 0, total: 0 },
    );
  };
}

export const squadsPageState = new SquadsPageState();
