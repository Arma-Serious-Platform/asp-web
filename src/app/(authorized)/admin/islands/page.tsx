'use client';

import { AddButton, AdminLayout } from '@/app/(authorized)/admin/ui/admin-layout';
import { ManageIslandModal } from './ui/manage';
import { Input } from '@/shared/ui/atoms/input';
import { DataList } from '@/shared/ui/organisms/data-list';
import { observer } from 'mobx-react-lite';
import dayjs from 'dayjs';
import { parseAsString, useQueryStates } from 'nuqs';
import { useEffect, useState } from 'react';
import { useDebounce } from 'react-use';
import { islandsPageState } from './state/islands-page.state';
import { session } from '@/entities/session/session.state';
import { useAdminRouteGuard } from '@/app/(authorized)/admin/state/use-tech-admin-routes-guard';
import { DeleteButton, EditButton } from '../ui/row-actions';
import { Tile, TileList } from '../ui/admin-tiles';

const AdminIslandsPage = observer(() => {
  useAdminRouteGuard(session.canManageIslands);
  const [search, setSearch] = useState('');
  const [params, setParams] = useQueryStates({
    search: parseAsString.withDefault(''),
  });

  useDebounce(
    () => {
      void setParams({ search: search.trim() });
    },
    200,
    [search],
  );

  useEffect(() => {
    void islandsPageState.pagination.loadAll({ search: params.search || undefined });
  }, [params.search]);

  const { modal } = islandsPageState.manageIsland;

  return (
    <AdminLayout
      title="Острови"
      total={islandsPageState.pagination.total}
      action={<AddButton onClick={() => modal.open({ mode: 'manage' })}>Додати острів</AddButton>}>
      <ManageIslandModal
        state={islandsPageState.manageIsland}
        onCreateSuccess={() => void islandsPageState.pagination.refetch()}
        onUpdateSuccess={() => void islandsPageState.pagination.refetch()}
        onDeleteSuccess={() => void islandsPageState.pagination.refetch()}
      />

      <div className="mb-3 sm:max-w-110">
        <Input
          searchIcon
          closeIcon
          autoFocus
          aria-label="Пошук за назвою або кодом"
          placeholder="Пошук за назвою або кодом"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </div>

      <DataList
        count={islandsPageState.pagination.data.length}
        isLoading={islandsPageState.pagination.loader.isLoading}
        onReset={search ? () => setSearch('') : undefined}>
        <TileList>
          {islandsPageState.pagination.data.map(({ id, name, data }) => (
            <Tile
              key={id}
              title={name}
              actions={
                <>
                  <EditButton name={name} onClick={() => modal.open({ island: data, mode: 'manage' })} />
                  <DeleteButton name={name} onClick={() => modal.open({ island: data, mode: 'delete' })} />
                </>
              }>
              <p className="font-mono wrap-anywhere">{data.code}</p>
              <p>Створено {dayjs(data.createdAt).format('DD.MM.YYYY HH:mm')}</p>
            </Tile>
          ))}
        </TileList>
      </DataList>
    </AdminLayout>
  );
});

export default AdminIslandsPage;
