'use client';

import { useEffect, useMemo } from 'react';
import { observer } from 'mobx-react-lite';

import { AddButton, AdminLayout } from '@/app/(authorized)/admin/ui/admin-layout';
import { useAdminRouteGuard } from '@/app/(authorized)/admin/state/use-tech-admin-routes-guard';
import { session } from '@/entities/session/session.state';
import { DataTable } from '@/shared/ui/organisms/data-table';
import { botsPageState } from './state/bots-page.state';
import { getColumns } from './data';
import { ManageBotsModal } from './ui/manage';

const AdminBotsPage = observer(() => {
  useAdminRouteGuard(session.canAccessBotNotifications);

  useEffect(() => {
    void botsPageState.load();
  }, []);

  const refresh = () => void botsPageState.load();

  const { bots, loader, manage } = botsPageState;
  const canManage = session.canManageBotNotifications;
  const canSend = session.canSendManualBotNotifications;

  const columns = useMemo(() => getColumns({ canManage, canSend }), [canManage, canSend]);

  return (
    <AdminLayout
      title="Боти-месенджери"
      total={bots.length}
      action={canManage && <AddButton onClick={() => manage.modal.open({ mode: 'manage' })}>Додати бота</AddButton>}>
      <ManageBotsModal
        state={botsPageState.manage}
        onCreateSuccess={refresh}
        onUpdateSuccess={refresh}
        onDeleteSuccess={refresh}
        onSendSuccess={refresh}
      />

      <DataTable label="Боти-месенджери" columns={columns} data={bots} isLoading={loader.isLoading} />
    </AdminLayout>
  );
});

export default AdminBotsPage;
