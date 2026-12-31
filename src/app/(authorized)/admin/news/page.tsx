'use client';

import { AddButton, AdminLayout } from '@/app/(authorized)/admin/ui/admin-layout';
import { useAdminRouteGuard } from '@/app/(authorized)/admin/state/use-tech-admin-routes-guard';
import { session } from '@/entities/session/session.state';
import { observer } from 'mobx-react-lite';
import { useEffect, useMemo } from 'react';
import { parseAsString, useQueryStates } from 'nuqs';

import { newsPageState } from './state/news-page.state';
import { DataTable } from '@/shared/ui/organisms/data-table';
import { columns } from './data';
import { ManageNewsModal } from './ui/manage';
import { NewsFilters, NewsFiltersState } from './ui/news-filters';
import { FindNewsDto, NewsType } from '@/shared/sdk/news/news.schemas';

const emptyFilters: NewsFiltersState = {
  authorId: null,
  type: null,
  dateFrom: null,
  dateTo: null,
  published: null,
};

const toNewsListQuery = (params: NewsFiltersState): FindNewsDto => ({
  take: 50,
  skip: 0,
  ...(params.authorId && { authorId: params.authorId }),
  ...(params.type && { type: params.type as NewsType }),
  ...(params.dateFrom && { dateFrom: params.dateFrom }),
  ...(params.dateTo && { dateTo: params.dateTo }),
  ...(params.published === 'true' && { published: true }),
  ...(params.published === 'false' && { published: false }),
});

const AdminNewsPage = observer(() => {
  useAdminRouteGuard(session.canManageNews);

  const [params, setParams] = useQueryStates({
    authorId: parseAsString,
    type: parseAsString,
    dateFrom: parseAsString,
    dateTo: parseAsString,
    published: parseAsString,
  });

  const isFilterApplied = useMemo(
    () => Boolean(params.authorId || params.type || params.dateFrom || params.dateTo || params.published),
    [params],
  );

  useEffect(() => {
    void newsPageState.manageNews.loadAuthors();
  }, []);

  useEffect(() => {
    void newsPageState.pagination.init(toNewsListQuery(params));
  }, [params]);

  const refresh = () => void newsPageState.pagination.init(toNewsListQuery(params));

  const reset = () => void setParams(emptyFilters);

  const { manageNews, pagination } = newsPageState;

  return (
    <AdminLayout
      title="Новини"
      total={pagination.total}
      action={<AddButton onClick={() => manageNews.modal.open({ mode: 'manage' })}>Додати новину</AddButton>}>
      <ManageNewsModal
        state={newsPageState.manageNews}
        onCreateSuccess={refresh}
        onUpdateSuccess={refresh}
        onDeleteSuccess={refresh}
      />

      <NewsFilters
        filters={params}
        setFilters={patch => void setParams(patch)}
        onReset={reset}
        isFilterApplied={isFilterApplied}
      />

      <DataTable
        label="Новини"
        columns={columns}
        data={pagination.data}
        total={pagination.total}
        isLoading={pagination.loader.isLoading}
        onLoadMore={() => void pagination.loadMore()}
        onReset={isFilterApplied ? reset : undefined}
      />
    </AdminLayout>
  );
});

export default AdminNewsPage;
