'use client';

import { session } from '@/entities/session/session.state';
import { useAdminRouteGuard } from '@/app/(authorized)/admin/state/use-tech-admin-routes-guard';
import { AddButton, AdminLayout } from '@/app/(authorized)/admin/ui/admin-layout';
import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';

import { serversPageState } from './state/servers-page.state';

import { DataTable } from '@/shared/ui/organisms/data-table';
import { columns } from './data';
import { ManageServerModal } from '@/app/(authorized)/admin/servers/ui/manage-server';

const AdminPage = observer(() => {
  useAdminRouteGuard(session.canManageServers);

  useEffect(() => {
    serversPageState.server.findServers({
      fetchActualInfo: false,
    });
  }, []);

  const { manageServer, server } = serversPageState;

  return (
    <AdminLayout
      title="Сервери"
      total={server.servers.length}
      action={<AddButton onClick={() => manageServer.modal.open({ mode: 'manage' })}>Додати сервер</AddButton>}>
      <ManageServerModal
        state={serversPageState.manageServer}
        onCreateSuccess={() => {
          serversPageState.server.findServers({
            fetchActualInfo: false,
          });
        }}
        onUpdateSuccess={() => {
          serversPageState.server.findServers({
            fetchActualInfo: false,
          });
        }}
        onDeleteSuccess={() => {
          serversPageState.server.findServers({
            fetchActualInfo: false,
          });
        }}
        existedServers={serversPageState.server.servers}
      />

      <DataTable label="Сервери" columns={columns} data={server.servers} isLoading={server.loader.isLoading} />
    </AdminLayout>
  );
});

export default AdminPage;
