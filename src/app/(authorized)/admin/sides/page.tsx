'use client';

import { session } from '@/entities/session/session.state';
import { useAdminRouteGuard } from '@/app/(authorized)/admin/state/use-tech-admin-routes-guard';
import { AdminLayout } from '@/app/(authorized)/admin/ui/admin-layout';
import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';

import { sidesPageState } from './state/sides-page.state';

import { DataTable } from '@/shared/ui/organisms/data-table';
import { columns } from './data';

const AdminPage = observer(() => {
  useAdminRouteGuard(session.canManageSquadsAndSides);

  useEffect(() => {
    sidesPageState.pagination.loadAll();
  }, []);

  const { pagination } = sidesPageState;

  return (
    <AdminLayout title="Сторони" total={pagination.total}>
      <DataTable label="Сторони" columns={columns} data={pagination.data} isLoading={pagination.loader.isLoading} />
    </AdminLayout>
  );
});

export default AdminPage;
