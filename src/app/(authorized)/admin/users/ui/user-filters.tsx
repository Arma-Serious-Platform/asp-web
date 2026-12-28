'use client';

import { observer } from 'mobx-react-lite';

import { session } from '@/entities/session/session.state';
import { UserModel } from '@/entities/user/user.model';
import { UserRole, UserStatus } from '@/shared/sdk/types';
import { Input, NumericInput } from '@/shared/ui/atoms/input';
import { Select } from '@/shared/ui/atoms/select';
import {
  SEGMENT_CLASS_NAME,
  SEGMENT_GROUP_CLASS_NAME,
  SEGMENT_HEIGHT_CLASS_NAME,
  SEGMENT_PRESSED_CLASS_NAME,
} from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';
import { AdminFilters } from '../../ui/admin-filters';

export type UserFiltersState = {
  roles: string[] | null;
  status: string | null;
  warningCount: string | null;
};

type UserFiltersProps = {
  search: string;
  onSearchChange: (value: string) => void;
  filters: UserFiltersState;
  setFilters: (patch: Partial<UserFiltersState>) => void;
  onReset: () => void;
  isFilterApplied: boolean;
};

const roleOptions = Object.values(UserRole).map(role => ({
  value: role,
  label: UserModel.roleLabels[role],
}));

const statusOptions = [
  { value: null, label: 'Усі' },
  { value: UserStatus.ACTIVE, label: 'Активні' },
  { value: UserStatus.BANNED, label: 'Заблоковані' },
];

export const UserFilters = observer(
  ({ search, onSearchChange, filters, setFilters, onReset, isFilterApplied }: UserFiltersProps) => (
    <AdminFilters
      className="sm:grid-cols-2"
      activeCount={[filters.roles?.length, filters.status, filters.warningCount].filter(Boolean).length}
      isFilterApplied={isFilterApplied}
      onReset={onReset}
      search={
        <div className="min-w-0 grow-[1.6] basis-0">
          <Input
            searchIcon
            closeIcon
            autoFocus
            aria-label="Пошук гравця"
            placeholder={session.canSeeSensitiveUsersData ? 'Позивний або Steam ID' : 'Пошук за позивним'}
            value={search}
            onChange={e => onSearchChange(e.target.value)}
          />
        </div>
      }>
      <div className="min-w-0 grow basis-full @min-[980px]:basis-0">
        <Select
          title="Ролі"
          placeholder="Усі ролі"
          localSearch
          multiple
          canReset
          options={roleOptions}
          value={filters.roles ?? []}
          onChange={value => setFilters({ roles: value.length ? value : null })}
        />
      </div>
      <div
        role="group"
        aria-label="Статус"
        className={cn(SEGMENT_GROUP_CLASS_NAME, 'basis-full @min-[980px]:shrink-0 @min-[980px]:basis-auto')}>
        {statusOptions.map(({ value, label }) => (
          <button
            key={label}
            type="button"
            aria-pressed={filters.status === value}
            className={cn(
              SEGMENT_CLASS_NAME,
              SEGMENT_HEIGHT_CLASS_NAME,
              SEGMENT_PRESSED_CLASS_NAME,
              'grow px-2.5 sm:px-3.5',
            )}
            onClick={() => setFilters({ status: value })}>
            {label}
          </button>
        ))}
      </div>
      <div className="min-w-0 grow-[0.7] basis-full @min-[980px]:basis-0">
        <NumericInput
          aria-label="Кількість попереджень"
          placeholder="Попереджень"
          min={0}
          value={filters.warningCount ?? ''}
          onChange={e => setFilters({ warningCount: e.target.value || null })}
        />
      </div>
    </AdminFilters>
  ),
);
