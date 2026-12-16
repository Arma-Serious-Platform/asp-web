'use client';

import { LoaderIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { useRouter } from 'next/navigation';
import { parseAsInteger, parseAsString, parseAsStringEnum, useQueryStates } from 'nuqs';
import { FC, Suspense, useEffect, useMemo, useRef } from 'react';

import { session } from '@/entities/session/session.state';
import { ROUTES } from '@/shared/config/routes';
import {
  MissionObjective,
  MissionOrderBySchema,
  MissionOrderTypeSchema,
  MissionStatus,
  MissionType,
  State,
} from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';

import { MISSIONS_PAGE_SIZE, missionsState } from './state/missions-page.state';
import { CreateMissionModal } from './ui/create-mission';
import { MissionCard } from './ui/mission-card';
import { MissionFilters, type MissionFiltersState } from './ui/mission-filters';
import { MissionsLayout } from './ui/missions-layout';
import { BUTTON_CLASS_NAME, SOFT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';

const GRID_CLASS_NAME =
  'mt-3 grid gap-3 sm:mt-5 sm:gap-4 min-[35rem]:grid-cols-2 min-[53.75rem]:grid-cols-3 lg:gap-5 min-[72rem]:grid-cols-4 2xl:grid-cols-5';

const EMPTY_FILTERS = {
  search: null,
  status: null,
  state: null,
  islandId: null,
  authorId: null,
  reviewerId: null,
  minSlots: null,
  maxSlots: null,
  minSlotsToPlay: null,
  missionType: null,
  missionObjective: null,
} satisfies Partial<MissionFiltersState>;

const FILTER_KEYS = Object.keys(EMPTY_FILTERS) as (keyof typeof EMPTY_FILTERS)[];

const MissionsSkeleton: FC = () => (
  <div role="status" aria-label="Завантаження місій" className={GRID_CLASS_NAME}>
    {Array.from({ length: 10 }, (_, index) => (
      <div key={index} className="h-107 animate-pulse rounded-2xl bg-white/8" />
    ))}
  </div>
);

const MissionsPageContent = observer(() => {
  const router = useRouter();
  const hasLoadedPageExtras = useRef(false);
  const [filters, setFilters] = useQueryStates({
    search: parseAsString,
    status: parseAsStringEnum(Object.values(MissionStatus)),
    state: parseAsStringEnum(Object.values(State)),
    islandId: parseAsString,
    authorId: parseAsString,
    reviewerId: parseAsString,
    minSlots: parseAsInteger,
    maxSlots: parseAsInteger,
    minSlotsToPlay: parseAsInteger,
    missionType: parseAsStringEnum(Object.values(MissionType)),
    missionObjective: parseAsStringEnum(Object.values(MissionObjective)),
    orderBy: parseAsStringEnum(MissionOrderBySchema.options).withDefault(MissionOrderBySchema.enum.createdAt),
    orderType: parseAsStringEnum(MissionOrderTypeSchema.options).withDefault(MissionOrderTypeSchema.enum.desc),
  });

  const isFilterApplied = FILTER_KEYS.some(key => filters[key] !== null);

  /** Фільтри живуть в адресі: їх змінюють і ця сторінка, і посилання на кшталт «Мої місії» в шапці. */
  const filtersKey = useMemo(() => JSON.stringify(filters), [filters]);

  useEffect(() => {
    if (!session.isSessionReady) return;

    if (!session.isAuthorized) {
      hasLoadedPageExtras.current = false;
      router.push(ROUTES.auth.login);
    }
  }, [router, session.isAuthorized, session.isSessionReady]);

  useEffect(() => {
    if (!session.isSessionReady || !session.isAuthorized) return;

    const params = {
      authorId: filters.authorId || undefined,
      reviewerId: filters.reviewerId || undefined,
      status: filters.status || undefined,
      state: filters.state || undefined,
      islandId: filters.islandId || undefined,
      search: filters.search || undefined,
      minSlots: filters.minSlots ?? undefined,
      maxSlots: filters.maxSlots ?? undefined,
      minSlotsToPlay: filters.minSlotsToPlay ?? undefined,
      missionType: filters.missionType || undefined,
      missionObjective: filters.missionObjective || undefined,
      orderBy: filters.orderBy,
      orderType: filters.orderType,
      take: MISSIONS_PAGE_SIZE,
      skip: 0,
    };

    if (!hasLoadedPageExtras.current) {
      hasLoadedPageExtras.current = true;
      void missionsState.init(params);
      return;
    }

    void missionsState.missionsPagination.init(params);
  }, [session.isAuthorized, session.isSessionReady, filtersKey]);

  useEffect(() => {
    return () => {
      missionsState.pageLoader.start();
    };
  }, []);

  if (!session.isSessionReady || !session.isAuthorized) {
    return null;
  }

  const openCreateMission = () => missionsState.createMissionState.visibility.open();
  const resetFilters = () => void setFilters(EMPTY_FILTERS);

  const { data: missions, total, loader, canLoadMore } = missionsState.missionsPagination;
  const isLoading = loader.isLoading;
  const isInitialLoading = missions.length === 0 && (isLoading || missionsState.pageLoader.isLoading);

  return (
    <MissionsLayout>
      <CreateMissionModal
        state={missionsState.createMissionState}
        onSuccess={missionId => router.push(ROUTES.missions.id(missionId))}
      />

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[2.125rem] leading-tight font-extrabold tracking-tight sm:text-[2.75rem]">
          Місії
          {!isInitialLoading && (
            <span className="ml-2.5 text-xl font-medium tracking-normal text-zinc-400 tabular-nums sm:text-2xl">
              {total}
            </span>
          )}
        </h1>
        <Button type="button" onClick={openCreateMission} className={cn(BUTTON_CLASS_NAME, 'sm:px-5.5')}>
          Створити місію
        </Button>
      </div>

      <MissionFilters filters={filters} setFilters={patch => void setFilters(patch)} onReset={resetFilters} />

      {isInitialLoading ? (
        <MissionsSkeleton />
      ) : missions.length === 0 ? (
        <div className="mt-5.5 rounded-2xl bg-neutral-900/94 px-5 py-14 text-center">
          <h2 className="text-[1.625rem] leading-tight font-bold">
            {isFilterApplied ? 'Нічого не знайдено' : 'Місій поки немає'}
          </h2>
          <p className="mt-1.5 mb-5 text-lg text-zinc-300">
            {isFilterApplied ? 'Змініть назву або фільтри.' : 'Створіть першу.'}
          </p>
          {isFilterApplied ? (
            <Button type="button" variant="secondary" onClick={resetFilters} className={SOFT_BUTTON_CLASS_NAME}>
              Скинути все
            </Button>
          ) : (
            <Button type="button" onClick={openCreateMission} className={BUTTON_CLASS_NAME}>
              Створити місію
            </Button>
          )}
        </div>
      ) : (
        <>
          <ul aria-busy={isLoading} className={GRID_CLASS_NAME}>
            {missions.map(mission => (
              <li key={mission.id} className="min-w-0">
                <MissionCard mission={mission.data} />
              </li>
            ))}
          </ul>

          {canLoadMore && (
            <Button
              type="button"
              variant="secondary"
              disabled={isLoading}
              onClick={() => void missionsState.missionsPagination.loadMore()}
              className={cn(SOFT_BUTTON_CLASS_NAME, 'mx-auto mt-7 flex max-sm:w-full')}>
              {isLoading && <LoaderIcon className="size-4 animate-spin" />}
              Показати більше
            </Button>
          )}
        </>
      )}
    </MissionsLayout>
  );
});

const MissionsPage = () => (
  <Suspense
    fallback={
      <MissionsLayout>
        <MissionsSkeleton />
      </MissionsLayout>
    }>
    <MissionsPageContent />
  </Suspense>
);

export default MissionsPage;
