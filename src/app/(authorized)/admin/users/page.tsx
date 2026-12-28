'use client';

import { AdminLayout } from '@/app/(authorized)/admin/ui/admin-layout';
import { session } from '@/entities/session/session.state';
import { observer } from 'mobx-react-lite';
import { useEffect, useMemo, useState } from 'react';
import { parseAsArrayOf, parseAsString, useQueryStates } from 'nuqs';
import { usersPageState } from './state/users-page.state';
import { useDebounce } from 'react-use';
import { DataTable } from '@/shared/ui/organisms/data-table';
import { columns, STEAM_ID_COLUMN } from './data';
import { UserAdminActionsModals } from '@/app/(authorized)/admin/users';
import { useAdminRouteGuard } from '@/app/(authorized)/admin/state/use-tech-admin-routes-guard';
import { UserFilters, UserFiltersState } from './ui/user-filters';
import { FindUsersDto, UserRole, UserStatus } from '@/shared/sdk/types';

const emptyFilters: UserFiltersState & { search: string } = {
  search: '',
  roles: null,
  status: null,
  warningCount: null,
};

const toUsersListQuery = (params: UserFiltersState & { search: string }): FindUsersDto => {
  const warningCount =
    params.warningCount !== null && params.warningCount !== '' ? Number(params.warningCount) : undefined;

  return {
    take: 25,
    skip: 0,
    search: params.search || '',
    ...(params.roles?.length && { roles: params.roles as UserRole[] }),
    ...(params.status && { status: params.status as UserStatus }),
    ...(warningCount !== undefined && Number.isFinite(warningCount) && { warningCount }),
  };
};

const AdminPage = observer(() => {
  useAdminRouteGuard(session.canManageUsers);

  const [search, setSearch] = useState('');
  const [params, setParams] = useQueryStates({
    search: parseAsString.withDefault(''),
    roles: parseAsArrayOf(parseAsString),
    status: parseAsString,
    warningCount: parseAsString,
  });

  useDebounce(
    () => {
      setParams({ search });
    },
    200,
    [search],
  );

  useEffect(() => {
    setSearch(params.search || '');
  }, [params.search]);

  const isFilterApplied = useMemo(
    () => Boolean(params.search || params.roles?.length || params.status || params.warningCount),
    [params],
  );

  useEffect(() => {
    usersPageState.pagination.init(toUsersListQuery(params));
  }, [params]);

  const reset = () => {
    setSearch('');
    setParams({ ...emptyFilters });
  };

  const { pagination } = usersPageState;

  const visibleColumns = useMemo(
    () => columns.filter(column => session.canSeeSensitiveUsersData || column.id !== STEAM_ID_COLUMN),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session.canSeeSensitiveUsersData],
  );

  return (
    <AdminLayout title="Гравці" total={pagination.total}>
      <UserAdminActionsModals
        model={usersPageState.adminActions}
        onBanSuccess={user => {
          usersPageState.afterBanUser(user);
        }}
        onUnbanSuccess={user => {
          usersPageState.afterUnbanUser(user);
        }}
        onChangeNicknameSuccess={user => {
          usersPageState.afterChangeNickname(user);
        }}
        onIssueWarningSuccess={response => {
          usersPageState.afterIssueWarning(response);
        }}
        onWarningRemoved={warning => {
          usersPageState.afterWarningRemoved(warning);
        }}
        onChangeRoleSuccess={(userId, roles) => {
          usersPageState.afterChangeRole(userId, roles);
        }}
        onSetUserAchievementsSuccess={(userId, achievements) => {
          usersPageState.afterSetUserAchievements(userId, achievements);
        }}
      />

      <UserFilters
        search={search}
        onSearchChange={setSearch}
        filters={params}
        setFilters={patch => setParams(patch)}
        isFilterApplied={isFilterApplied}
        onReset={reset}
      />

      <DataTable
        label="Гравці"
        hasSingleAction
        columns={visibleColumns}
        data={pagination.data}
        total={pagination.total}
        isLoading={pagination.loader.isLoading}
        getRowClassName={user =>
          user.data.status === UserStatus.BANNED ? 'bg-red-600/10 @min-[860px]:hover:bg-red-600/14' : undefined
        }
        onLoadMore={() => {
          pagination.loadMore();
        }}
        onReset={isFilterApplied ? reset : undefined}
      />
    </AdminLayout>
  );
});

export default AdminPage;
