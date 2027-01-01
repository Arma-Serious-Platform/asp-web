'use client';

import { observer } from 'mobx-react-lite';
import { DateInput } from '@/shared/ui/atoms/input';
import { Select } from '@/shared/ui/atoms/select';
import { mapUsersToSelectOptions } from '@/entities/user/ui/user-select-options';
import { UserModel } from '@/entities/user/user.model';
import { cn } from '@/shared/utils/cn';
import { AdminFilters, FILTER_CLASS_NAME } from '../../ui/admin-filters';
import { weekendsPageState } from '../state/weekends-page.state';

export type WeekendFiltersState = {
  missionIds: string[] | null;
  hqSquadId: string | null;
  adminId: string | null;
  dateFrom: string | null;
  dateTo: string | null;
  published: string | null;
};

type WeekendFiltersProps = {
  filters: WeekendFiltersState;
  setFilters: (patch: Partial<WeekendFiltersState>) => void;
  onReset: () => void;
  isFilterApplied: boolean;
};

const publishedOptions = [
  { label: 'Публіковані', value: 'true' },
  { label: 'Не публіковані', value: 'false' },
];

export const WeekendFilters = observer(({ filters, setFilters, onReset, isFilterApplied }: WeekendFiltersProps) => {
  const { manageWeekend } = weekendsPageState;

  const missionOptions = manageWeekend.missions.options;
  const hqSquadOptions = manageWeekend.squads.pagination.data.map(squad => ({
    label: squad.data.tag,
    value: squad.id,
  }));
  const adminOptions = mapUsersToSelectOptions(
    manageWeekend.users.pagination.data.filter(user => UserModel.canAdminMission(user.data)),
  );

  return (
    <AdminFilters
      className="sm:grid-cols-3"
      activeCount={Object.values(filters).filter(value => value?.length).length}
      isFilterApplied={isFilterApplied}
      onReset={onReset}>
      <div className={FILTER_CLASS_NAME}>
        <Select
          title="Місія"
          placeholder="Усі місії"
          localSearch
          multiple
          canReset
          options={missionOptions}
          value={filters.missionIds ?? []}
          onChange={value => setFilters({ missionIds: value.length ? value : null })}
        />
      </div>
      <div className={FILTER_CLASS_NAME}>
        <Select
          title="Штаб"
          clearLabel="Усі штаби"
          localSearch
          options={hqSquadOptions}
          value={filters.hqSquadId ?? ''}
          onChange={value => setFilters({ hqSquadId: value || null })}
        />
      </div>
      <div className={cn(FILTER_CLASS_NAME, '@min-[980px]:grow-[1.38]')}>
        <Select
          title="Адміністратор"
          clearLabel="Усі адміністратори"
          localSearch
          options={adminOptions}
          value={filters.adminId ?? ''}
          onChange={value => setFilters({ adminId: value || null })}
        />
      </div>
      <div className={FILTER_CLASS_NAME}>
        <DateInput
          placeholder="Дата від"
          mode="date"
          value={filters.dateFrom ?? ''}
          onChange={e => setFilters({ dateFrom: e.target.value || null })}
        />
      </div>
      <div className={FILTER_CLASS_NAME}>
        <DateInput
          placeholder="Дата до"
          mode="date"
          value={filters.dateTo ?? ''}
          onChange={e => setFilters({ dateTo: e.target.value || null })}
        />
      </div>
      <div className={FILTER_CLASS_NAME}>
        <Select
          title="Публікація"
          clearLabel="Усі анонси"
          options={publishedOptions}
          value={filters.published ?? ''}
          onChange={value => setFilters({ published: value || null })}
        />
      </div>
    </AdminFilters>
  );
});
