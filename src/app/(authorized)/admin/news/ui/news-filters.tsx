'use client';

import { observer } from 'mobx-react-lite';
import { DateInput } from '@/shared/ui/atoms/input';
import { Select } from '@/shared/ui/atoms/select';
import { NEWS_TYPE_LABELS } from '@/entities/news';
import { NewsType } from '@/shared/sdk/news/news.schemas';
import { mapUsersToSelectOptions } from '@/entities/user/ui/user-select-options';
import { cn } from '@/shared/utils/cn';
import { AdminFilters, FILTER_CLASS_NAME } from '../../ui/admin-filters';
import { newsPageState } from '../state/news-page.state';

export type NewsFiltersState = {
  authorId: string | null;
  type: string | null;
  dateFrom: string | null;
  dateTo: string | null;
  published: string | null;
};

type NewsFiltersProps = {
  filters: NewsFiltersState;
  setFilters: (patch: Partial<NewsFiltersState>) => void;
  onReset: () => void;
  isFilterApplied: boolean;
};

const typeOptions = Object.values(NewsType).map(value => ({
  label: NEWS_TYPE_LABELS[value],
  value,
}));

const publishedOptions = [
  { label: 'Опубліковані', value: 'true' },
  { label: 'Чернетки', value: 'false' },
];

export const NewsFilters = observer(({ filters, setFilters, onReset, isFilterApplied }: NewsFiltersProps) => {
  const authorOptions = mapUsersToSelectOptions(newsPageState.manageNews.authors);

  return (
    <AdminFilters
      className="sm:grid-cols-6"
      activeCount={Object.values(filters).filter(value => value?.length).length}
      isFilterApplied={isFilterApplied}
      onReset={onReset}>
      <div className={cn(FILTER_CLASS_NAME, 'sm:col-span-2')}>
        <Select
          title="Автор"
          clearLabel="Усі автори"
          localSearch
          options={authorOptions}
          value={filters.authorId ?? ''}
          onChange={value => setFilters({ authorId: value || null })}
        />
      </div>
      <div className={cn(FILTER_CLASS_NAME, 'sm:col-span-2')}>
        <Select
          title="Тип"
          clearLabel="Усі типи"
          options={typeOptions}
          value={filters.type ?? ''}
          onChange={value => setFilters({ type: value || null })}
        />
      </div>
      <div className={cn(FILTER_CLASS_NAME, 'sm:col-span-2')}>
        <Select
          title="Статус"
          clearLabel="Усі статуси"
          options={publishedOptions}
          value={filters.published ?? ''}
          onChange={value => setFilters({ published: value || null })}
        />
      </div>
      <div className={cn(FILTER_CLASS_NAME, 'sm:col-span-3')}>
        <DateInput
          placeholder="Від"
          mode="date"
          value={filters.dateFrom ?? ''}
          onChange={e => setFilters({ dateFrom: e.target.value || null })}
        />
      </div>
      <div className={cn(FILTER_CLASS_NAME, 'sm:col-span-3')}>
        <DateInput
          placeholder="До"
          mode="date"
          value={filters.dateTo ?? ''}
          onChange={e => setFilters({ dateTo: e.target.value || null })}
        />
      </div>
    </AdminFilters>
  );
});
