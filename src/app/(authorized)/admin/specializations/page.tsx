'use client';

import { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { MedalIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { session } from '@/entities/session/session.state';
import { ManageSpecializationModal } from './ui/manage';
import { Input } from '@/shared/ui/atoms/input';
import { DataList } from '@/shared/ui/organisms/data-list';
import { AddButton, AdminLayout } from '@/app/(authorized)/admin/ui/admin-layout';
import { useAdminRouteGuard } from '@/app/(authorized)/admin/state/use-tech-admin-routes-guard';
import { specializationsPageState } from './state/specializations-page.state';
import { AdminImage } from '../ui/admin-image';
import { DeleteButton, EditButton } from '../ui/row-actions';
import { Tile, TileList } from '../ui/admin-tiles';

/** Колір, яким сайт показує спеціалізацію без власного. */
const DEFAULT_COLOR = '#84cc16';

const AdminSpecializationsPage = observer(() => {
  useAdminRouteGuard(session.canManageSpecializations);
  const [search, setSearch] = useState('');

  useEffect(() => {
    void specializationsPageState.load();
  }, []);

  const filteredSpecializations = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) return specializationsPageState.specializations;

    return specializationsPageState.specializations.filter(specialization =>
      specialization.name.toLowerCase().includes(normalizedSearch),
    );
  }, [search, specializationsPageState.specializations]);

  const { modal } = specializationsPageState.manageSpecialization;

  return (
    <AdminLayout
      title="Спеціалізації"
      total={filteredSpecializations.length}
      action={<AddButton onClick={() => modal.open({ mode: 'manage' })}>Додати спеціалізацію</AddButton>}>
      <ManageSpecializationModal
        state={specializationsPageState.manageSpecialization}
        onCreateSuccess={() => void specializationsPageState.load()}
        onUpdateSuccess={() => void specializationsPageState.load()}
        onDeleteSuccess={() => void specializationsPageState.load()}
      />

      <div className="mb-3 sm:max-w-110">
        <Input
          searchIcon
          closeIcon
          autoFocus
          aria-label="Пошук за назвою"
          placeholder="Пошук за назвою"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </div>

      <DataList
        count={filteredSpecializations.length}
        isLoading={specializationsPageState.loader.isLoading}
        onReset={search ? () => setSearch('') : undefined}>
        <TileList isWide>
          {filteredSpecializations.map(specialization => (
            <Tile
              key={specialization.id}
              title={specialization.name}
              image={<AdminImage url={specialization.icon?.url} icon={MedalIcon} />}
              actions={
                <>
                  <EditButton
                    name={specialization.name}
                    onClick={() => modal.open({ specialization, mode: 'manage' })}
                  />
                  <DeleteButton
                    name={specialization.name}
                    onClick={() => modal.open({ specialization, mode: 'delete' })}
                  />
                </>
              }>
              <p className="flex items-center gap-1.5 font-mono">
                <span
                  aria-hidden
                  className="size-2.75 shrink-0 rounded-full"
                  style={{ backgroundColor: specialization.color || DEFAULT_COLOR }}
                />
                {specialization.color || DEFAULT_COLOR}
              </p>
              <p>Створено {dayjs(specialization.createdAt).format('DD.MM.YYYY HH:mm')}</p>
            </Tile>
          ))}
        </TileList>
      </DataList>
    </AdminLayout>
  );
});

export default AdminSpecializationsPage;
