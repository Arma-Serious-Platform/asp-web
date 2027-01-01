'use client';

import { useEffect, useMemo, useState } from 'react';
import { observer } from 'mobx-react-lite';

import { session } from '@/entities/session/session.state';
import { ManageApiKeysModal } from './ui/manage';
import { Input } from '@/shared/ui/atoms/input';
import { DataTable } from '@/shared/ui/organisms/data-table';
import { AddButton, AdminLayout } from '@/app/(authorized)/admin/ui/admin-layout';
import { useAdminRouteGuard } from '@/app/(authorized)/admin/state/use-tech-admin-routes-guard';
import { apiKeysPageState } from './state/api-keys-page.state';
import { columns } from './data';

const AdminApiKeysPage = observer(() => {
  useAdminRouteGuard(session.canManageApiKeys);
  const [search, setSearch] = useState('');

  useEffect(() => {
    void apiKeysPageState.load();
  }, []);

  const filtered = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    if (!normalizedSearch) return apiKeysPageState.apiKeys;

    return apiKeysPageState.apiKeys.filter(
      key =>
        key.name.toLowerCase().includes(normalizedSearch) || key.keyPrefix.toLowerCase().includes(normalizedSearch),
    );
  }, [search, apiKeysPageState.apiKeys]);

  return (
    <AdminLayout
      title="API ключі"
      total={filtered.length}
      action={
        <AddButton onClick={() => apiKeysPageState.manage.modal.open({ mode: 'manage' })}>Створити ключ</AddButton>
      }>
      <ManageApiKeysModal
        state={apiKeysPageState.manage}
        onCreateSuccess={() => void apiKeysPageState.load()}
        onUpdateSuccess={() => void apiKeysPageState.load()}
        onDeleteSuccess={() => void apiKeysPageState.load()}
      />

      <div className="mb-3 sm:max-w-110">
        <Input
          searchIcon
          closeIcon
          autoFocus
          aria-label="Пошук за назвою або префіксом"
          placeholder="Пошук за назвою або префіксом"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </div>

      <DataTable
        label="API ключі"
        columns={columns}
        data={filtered}
        isLoading={apiKeysPageState.loader.isLoading}
        onReset={search ? () => setSearch('') : undefined}
      />
    </AdminLayout>
  );
});

export default AdminApiKeysPage;
