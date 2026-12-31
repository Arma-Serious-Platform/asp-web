'use client';

import { AddButton, AdminLayout } from '@/app/(authorized)/admin/ui/admin-layout';
import { observer } from 'mobx-react-lite';
import { useEffect, useMemo } from 'react';
import { parseAsArrayOf, parseAsString, useQueryStates } from 'nuqs';

import { weekendsPageState } from './state/weekends-page.state';

import { DataList } from '@/shared/ui/organisms/data-list';
import { ManageWeekendModal } from './ui/manage';
import { WeekendCard } from './ui/weekend-card';
import { WeekendFilters, WeekendFiltersState } from './ui/weekend-filters';
import { FindWeekendsDto } from '@/shared/sdk/types';

const emptyFilters: WeekendFiltersState = {
  missionIds: null,
  hqSquadId: null,
  adminId: null,
  dateFrom: null,
  dateTo: null,
  published: null,
};

const toWeekendListQuery = (params: WeekendFiltersState): FindWeekendsDto => ({
  ...(params.missionIds?.length && { missionIds: params.missionIds }),
  ...(params.hqSquadId && { hqSquadId: params.hqSquadId }),
  ...(params.adminId && { adminId: params.adminId }),
  ...(params.dateFrom && { dateFrom: params.dateFrom }),
  ...(params.dateTo && { dateTo: params.dateTo }),
  ...(params.published === 'true' && { published: true }),
  ...(params.published === 'false' && { published: false }),
});

const AdminPage = observer(() => {
  const [params, setParams] = useQueryStates({
    missionIds: parseAsArrayOf(parseAsString),
    hqSquadId: parseAsString,
    adminId: parseAsString,
    dateFrom: parseAsString,
    dateTo: parseAsString,
    published: parseAsString,
  });

  const isFilterApplied = useMemo(
    () =>
      Boolean(
        params.missionIds?.length ||
        params.hqSquadId ||
        params.adminId ||
        params.dateFrom ||
        params.dateTo ||
        params.published,
      ),
    [params],
  );

  useEffect(() => {
    void weekendsPageState.manageWeekend.init();
  }, []);

  useEffect(() => {
    weekendsPageState.pagination.init(toWeekendListQuery(params));
  }, [params]);

  const refresh = () => weekendsPageState.pagination.init(toWeekendListQuery(params));

  const reset = () => setParams({ ...emptyFilters });

  const { manageWeekend, pagination } = weekendsPageState;

  return (
    <AdminLayout
      title="Анонси"
      total={pagination.total}
      action={<AddButton onClick={() => manageWeekend.modal.open({ mode: 'manage' })}>Додати анонс</AddButton>}>
      <ManageWeekendModal
        state={manageWeekend}
        onCreateSuccess={refresh}
        onUpdateSuccess={refresh}
        onDeleteSuccess={refresh}
      />

      <WeekendFilters
        filters={params}
        setFilters={patch => setParams(patch)}
        isFilterApplied={isFilterApplied}
        onReset={reset}
      />

      <DataList
        count={pagination.data.length}
        total={pagination.total}
        isLoading={pagination.loader.isLoading}
        onLoadMore={() => void pagination.loadMore()}
        onReset={isFilterApplied ? reset : undefined}>
        <ul className="grid gap-2">
          {pagination.data.map(weekend => (
            <WeekendCard key={weekend.id} weekend={weekend.data} />
          ))}
        </ul>
      </DataList>
    </AdminLayout>
  );
});

export default AdminPage;
