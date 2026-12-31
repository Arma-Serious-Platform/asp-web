'use client';

import { session } from '@/entities/session/session.state';
import { useAdminRouteGuard } from '@/app/(authorized)/admin/state/use-tech-admin-routes-guard';
import { AddButton, AdminLayout } from '@/app/(authorized)/admin/ui/admin-layout';
import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';

import { squadsPageState } from './state/squads-page.state';

import { DataTable } from '@/shared/ui/organisms/data-table';
import { columns } from './data';

import { ManageSquadModal } from '@/app/(authorized)/admin/squads/ui/manage-squad';

const AdminPage = observer(() => {
  useAdminRouteGuard(session.canManageSquadsAndSides);

  useEffect(() => {
    squadsPageState.init();
  }, []);

  const { manageSquad, pagination } = squadsPageState;

  return (
    <AdminLayout
      title="Загони"
      total={pagination.total}
      action={<AddButton onClick={() => manageSquad.modal.open({ mode: 'manage' })}>Додати загін</AddButton>}>
      <ManageSquadModal
        model={squadsPageState.manageSquad}
        onCreateSuccess={() => {
          squadsPageState.init();
        }}
        onUpdateSuccess={() => {
          squadsPageState.init();
        }}
        onDeleteSuccess={() => {
          squadsPageState.init();
        }}
        existedSquads={squadsPageState.pagination.data.map(squad => squad.data)}
      />

      <DataTable label="Загони" columns={columns} data={pagination.data} isLoading={pagination.loader.isLoading} />
    </AdminLayout>
  );
});

export default AdminPage;
