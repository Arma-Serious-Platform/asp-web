'use client';

import { observer } from 'mobx-react-lite';
import { useEffect, useMemo, useState } from 'react';

import { session } from '@/entities/session/session.state';
import { getClientDomain } from '@/entities/sso/client-domain';
import { Input } from '@/shared/ui/atoms/input';
import { DataTable } from '@/shared/ui/organisms/data-table';
import { AddButton, AdminLayout } from '@/app/(authorized)/admin/ui/admin-layout';
import { useAdminRouteGuard } from '@/app/(authorized)/admin/state/use-tech-admin-routes-guard';
import { appsPageState } from './state/apps-page.state';
import { ManageAppModals } from './ui/manage';
import { columns } from './data';

const AdminAppsPage = observer(() => {
  useAdminRouteGuard(session.canManageSsoClients);
  const [search, setSearch] = useState('');

  useEffect(() => {
    void appsPageState.load();
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return appsPageState.apps;

    return appsPageState.apps.filter(
      app =>
        app.name.toLowerCase().includes(query) ||
        app.clientId.toLowerCase().includes(query) ||
        (getClientDomain(app.redirectUris) ?? '').toLowerCase().includes(query),
    );
  }, [search, appsPageState.apps]);

  return (
    <AdminLayout
      title="Додатки"
      description="Сайти, які пропонують «Увійти через VTG»"
      total={filtered.length}
      action={
        <AddButton onClick={() => appsPageState.manage.modal.open({ mode: 'manage' })}>Додати додаток</AddButton>
      }>
      <ManageAppModals state={appsPageState.manage} onChange={() => void appsPageState.load()} />

      <div className="mb-3 sm:max-w-110">
        <Input
          searchIcon
          closeIcon
          aria-label="Пошук за назвою, доменом або client ID"
          placeholder="Пошук за назвою, доменом або client ID"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </div>

      <DataTable
        label="Додатки"
        columns={columns}
        data={filtered}
        isLoading={appsPageState.loader.isLoading}
        onReset={search ? () => setSearch('') : undefined}
      />
    </AdminLayout>
  );
});

export default AdminAppsPage;
