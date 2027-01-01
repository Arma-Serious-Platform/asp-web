'use client';

import { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { TrophyIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { session } from '@/entities/session/session.state';
import { ManageAchievementModal } from './ui/manage';
import { Input } from '@/shared/ui/atoms/input';
import { DataList } from '@/shared/ui/organisms/data-list';
import { AddButton, AdminLayout } from '@/app/(authorized)/admin/ui/admin-layout';
import { useAdminRouteGuard } from '@/app/(authorized)/admin/state/use-tech-admin-routes-guard';
import { achievementsPageState } from './state/achievements-page.state';
import { AdminImage } from '../ui/admin-image';
import { DeleteButton, EditButton } from '../ui/row-actions';
import { Tile, TileList } from '../ui/admin-tiles';

const AdminAchievementsPage = observer(() => {
  useAdminRouteGuard(session.canManageAchievements);
  const [search, setSearch] = useState('');

  useEffect(() => {
    void achievementsPageState.load();
  }, []);

  const filteredAchievements = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) return achievementsPageState.achievements;

    return achievementsPageState.achievements.filter(
      achievement =>
        achievement.title.toLowerCase().includes(normalizedSearch) ||
        achievement.description.toLowerCase().includes(normalizedSearch),
    );
  }, [search, achievementsPageState.achievements]);

  const { modal } = achievementsPageState.manageAchievement;

  return (
    <AdminLayout
      title="Нагороди"
      total={filteredAchievements.length}
      action={<AddButton onClick={() => modal.open({ mode: 'manage' })}>Додати нагороду</AddButton>}>
      <ManageAchievementModal
        state={achievementsPageState.manageAchievement}
        onCreateSuccess={() => void achievementsPageState.load()}
        onUpdateSuccess={() => void achievementsPageState.load()}
        onDeleteSuccess={() => void achievementsPageState.load()}
      />

      <div className="mb-3 sm:max-w-110">
        <Input
          searchIcon
          closeIcon
          autoFocus
          aria-label="Пошук за назвою або описом"
          placeholder="Пошук за назвою або описом"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </div>

      <DataList
        count={filteredAchievements.length}
        isLoading={achievementsPageState.loader.isLoading}
        onReset={search ? () => setSearch('') : undefined}>
        <TileList isWide>
          {filteredAchievements.map(achievement => (
            <Tile
              key={achievement.id}
              title={achievement.title}
              image={<AdminImage url={achievement.icon?.url} icon={TrophyIcon} />}
              actions={
                <>
                  <EditButton name={achievement.title} onClick={() => modal.open({ achievement, mode: 'manage' })} />
                  <DeleteButton name={achievement.title} onClick={() => modal.open({ achievement, mode: 'delete' })} />
                </>
              }>
              {achievement.description && (
                <p title={achievement.description} className="line-clamp-2 wrap-anywhere text-zinc-300">
                  {achievement.description}
                </p>
              )}
              {achievement.createdAt && <p>Створено {dayjs(achievement.createdAt).format('DD.MM.YYYY HH:mm')}</p>}
            </Tile>
          ))}
        </TileList>
      </DataList>
    </AdminLayout>
  );
});

export default AdminAchievementsPage;
