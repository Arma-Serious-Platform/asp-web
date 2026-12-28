import { makeAutoObservable, runInAction } from 'mobx';
import toast from 'react-hot-toast';

import { headquartersApi, squadsApi, weekendsApi } from '@/shared/sdk';
import {
  Game,
  HeadquartersGamePlan,
  HeadquartersSlot,
  HeadquartersSquadShort,
  MissionVersionSlots,
  SideType,
  Squad,
} from '@/shared/sdk/types';

import {
  groupByDay,
  groupByWeek,
  hasSquad,
  HqPlan,
  HqPlanListItem,
  isFullPlan,
  isListedPlan,
  isPastPlan,
} from './plan-helpers';

const PAST_WEEKS_STEP = 3;

type SlotRequest = () => Promise<{ data: HeadquartersSlot }>;

const toggleSquad = (squads: HeadquartersSquadShort[], squad: HeadquartersSquadShort) =>
  hasSquad(squads, squad.id) ? squads.filter(({ id }) => id !== squad.id) : [...squads, squad];

const fetchPlan = async (planId: string): Promise<HqPlan> => {
  const { data } = await headquartersApi.findHeadquartersPlanById(planId);
  if (!isFullPlan(data)) throw new Error(`Headquarters plan ${planId} has no game`);

  return data;
};

export class HqPlansState {
  constructor() {
    makeAutoObservable<HqPlansState, 'pendingSlots' | 'savedSlots' | 'slotQueue'>(this, {
      pendingSlots: false,
      savedSlots: false,
      slotQueue: false,
    });
  }

  status: 'loading' | 'ready' | 'error' = 'loading';
  list: HqPlanListItem[] = [];
  /** Повні плани за id: усі майбутні та відкриті минулі. */
  details: Record<string, HqPlan> = {};
  failedPlanId: string | null = null;
  squads: Squad[] = [];
  /** Слоти всіх сторін місії за id гри. */
  missionSlots: Record<string, MissionVersionSlots> = {};
  failedMissionSlotsId: string | null = null;
  visiblePastWeeks = PAST_WEEKS_STEP;
  isPlanUpdating = false;

  /** Зміни слотів ідуть на сервер по черзі, щоб відповіді не перегнали одна одну. */
  private slotQueue: Promise<unknown> = Promise.resolve();
  /** Скільки змін кожного слота ще чекає на відповідь. */
  private pendingSlots = new Map<string, number>();
  /** Слоти в тому вигляді, в якому їх востаннє зберіг сервер. */
  private savedSlots = new Map<string, HeadquartersSlot>();

  get upcomingDays() {
    return groupByDay(this.list.filter(plan => !isPastPlan(plan)));
  }

  get pastWeeks() {
    return groupByWeek(this.list.filter(isPastPlan)).reverse();
  }

  get nearestPlanId(): string | undefined {
    return this.upcomingDays[0]?.plans[0].id;
  }

  getSquadLogo = (squadId: string) => this.squads.find(squad => squad.id === squadId)?.logo?.url;

  load = async (sideType: SideType) => {
    this.status = 'loading';

    try {
      const [plans, squads] = await Promise.all([
        headquartersApi.findHeadquartersPlans({ take: 200, skip: 0 }),
        squadsApi.findSquads({ take: 1000, skip: 0 }),
      ]);
      const list = (plans.data.data ?? []).filter(isListedPlan).filter(plan => plan.side?.type === sideType);
      const upcoming = await Promise.all(list.filter(plan => !isPastPlan(plan)).map(plan => fetchPlan(plan.id)));

      runInAction(() => {
        this.list = list;
        this.squads = (squads.data.data ?? []).filter(squad => squad.side?.type === sideType);
        this.details = Object.fromEntries(upcoming.map(plan => [plan.id, plan]));
        this.status = 'ready';
      });
    } catch (error) {
      console.error(error);
      runInAction(() => {
        this.status = 'error';
      });
    }
  };

  loadPlan = async (planId: string) => {
    this.failedPlanId = null;

    try {
      const plan = await fetchPlan(planId);

      runInAction(() => {
        this.details[planId] = plan;
      });
    } catch (error) {
      console.error(error);
      runInAction(() => {
        this.failedPlanId = planId;
      });
    }
  };

  /** Поки не було з'єднання, зміни інших не приходили. */
  refresh = async () => {
    const results = await Promise.allSettled(Object.keys(this.details).map(fetchPlan));

    for (const result of results) {
      if (result.status === 'fulfilled') this.replacePlan(result.value);
    }
  };

  /** Минулі плани завантажуються, коли їх відкривають. Рядок відкритого плану має бути видно у списку. */
  openPlan = (planId: string) => {
    if (!this.details[planId]) void this.loadPlan(planId);

    const week = this.pastWeeks.findIndex(({ plans }) => plans.some(plan => plan.id === planId));
    this.visiblePastWeeks = Math.max(this.visiblePastWeeks, week + 1);
  };

  showMorePastWeeks = () => {
    this.visiblePastWeeks += PAST_WEEKS_STEP;
  };

  loadMissionSlots = async (game: Game) => {
    if (this.missionSlots[game.id]) return;
    this.failedMissionSlotsId = null;

    try {
      const { data } = await weekendsApi.findWeekendById(game.weekendId);

      runInAction(() => {
        for (const { id, missionVersion } of data.games ?? []) {
          this.missionSlots[id] = missionVersion.slots ?? { attack: [], defense: [], friendly: [] };
        }
      });
    } catch (error) {
      console.error(error);
      runInAction(() => {
        this.failedMissionSlotsId = game.id;
      });
    }
  };

  replacePlan = (plan: HeadquartersGamePlan) => {
    if (!plan?.id || !isFullPlan(plan)) return;

    if (this.details[plan.id]) this.details[plan.id] = plan;

    this.list = this.list.map(item =>
      item.id === plan.id
        ? {
            ...item,
            gameCommanderId: plan.gameCommanderId,
            gameCommander: plan.gameCommander,
            hqSquadId: plan.hqSquadId,
            hqSquad: plan.hqSquad,
          }
        : item,
    );
  };

  private replaceSlot = (slot: HeadquartersSlot) => {
    const plan = Object.values(this.details).find(({ slots }) => slots.some(({ id }) => id === slot.id));
    if (!plan) return;

    this.details[plan.id] = { ...plan, slots: plan.slots.map(item => (item.id === slot.id ? slot : item)) };
  };

  /** Слот змінив хтось інший. Поки чекаємо на відповідь щодо власної зміни, новіші дані прийдуть у ній. */
  receiveSlot = (slot: HeadquartersSlot) => {
    if (slot?.id && !this.pendingSlots.has(slot.id)) this.replaceSlot(slot);
  };

  /** Показує зміну одразу, а після відповіді сервера бере слот із неї. */
  private changeSlot = async (
    planId: string,
    slot: HeadquartersSlot,
    patch: Partial<HeadquartersSlot>,
    request: SlotRequest,
    errorMessage: string,
  ): Promise<boolean> => {
    if (!this.pendingSlots.has(slot.id)) this.savedSlots.set(slot.id, slot);
    this.replaceSlot({ ...slot, ...patch });
    this.pendingSlots.set(slot.id, (this.pendingSlots.get(slot.id) ?? 0) + 1);

    const response = this.slotQueue.then(request);
    this.slotQueue = response.catch(() => undefined);

    const finish = () => {
      const left = (this.pendingSlots.get(slot.id) ?? 1) - 1;

      if (left > 0) this.pendingSlots.set(slot.id, left);
      else this.pendingSlots.delete(slot.id);
    };

    try {
      const { data } = await response;
      finish();
      this.savedSlots.set(slot.id, data);
      this.receiveSlot(data);
      return true;
    } catch (error) {
      finish();
      console.error(error);
      toast.error(errorMessage);
      // Без зв'язку план не перезавантажиться, тож незбережене прибираємо одразу.
      const saved = this.savedSlots.get(slot.id);
      if (saved) this.receiveSlot(saved);
      void this.loadPlan(planId);
      return false;
    }
  };

  toggleAssignedSquad = (planId: string, slot: HeadquartersSlot, squad: HeadquartersSquadShort) => {
    const dto = { squadId: squad.id };
    const request = hasSquad(slot.assignedSquads, squad.id)
      ? () => headquartersApi.unassignHeadquartersSlotSquad(slot.id, dto)
      : () => headquartersApi.assignHeadquartersSlotSquad(slot.id, dto);

    return this.changeSlot(
      planId,
      slot,
      { assignedSquads: toggleSquad(slot.assignedSquads, squad) },
      request,
      'Не вдалося змінити розподіл',
    );
  };

  toggleWantedSquad = (planId: string, slot: HeadquartersSlot, squad: HeadquartersSquadShort) => {
    const request = hasSquad(slot.wantedSquads, squad.id)
      ? () => headquartersApi.unassignHeadquartersSlotWantedSquad(slot.id)
      : () => headquartersApi.assignHeadquartersSlotWantedSquad(slot.id);

    return this.changeSlot(
      planId,
      slot,
      { wantedSquads: toggleSquad(slot.wantedSquads, squad) },
      request,
      'Не вдалося змінити список бажаючих',
    );
  };

  updateSlotText = (planId: string, slot: HeadquartersSlot, field: 'spawnPoint' | 'comment', value: string) => {
    const dto = { [field]: value || null };

    return this.changeSlot(
      planId,
      slot,
      dto,
      () => headquartersApi.updateHeadquartersSlot(slot.id, dto),
      'Не вдалося оновити слот',
    );
  };

  private updatePlan = async (request: () => Promise<{ data: HeadquartersGamePlan }>, errorMessage: string) => {
    this.isPlanUpdating = true;

    try {
      const { data } = await request();
      this.replacePlan(data);
      return true;
    } catch (error) {
      console.error(error);
      toast.error(errorMessage);
      return false;
    } finally {
      runInAction(() => {
        this.isPlanUpdating = false;
      });
    }
  };

  updatePlanUrl = (planId: string, value: string) =>
    this.updatePlan(
      () => headquartersApi.updateHeadquartersPlan(planId, { planUrl: value || null }),
      'Не вдалося оновити посилання на план',
    );

  assignCommander = (planId: string) =>
    this.updatePlan(() => headquartersApi.assignHeadquartersCommander(planId), 'Не вдалося призначити командира');

  unassignCommander = (planId: string) =>
    this.updatePlan(() => headquartersApi.unassignHeadquartersCommander(planId), 'Не вдалося зняти командира');

  assignHqSquad = (planId: string) =>
    this.updatePlan(() => headquartersApi.assignHeadquartersHqSquad(planId), 'Не вдалося призначити штабний загін');

  unassignHqSquad = (planId: string) =>
    this.updatePlan(() => headquartersApi.unassignHeadquartersHqSquad(planId), 'Не вдалося зняти штабний загін');
}
