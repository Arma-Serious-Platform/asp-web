'use client';

import { ChevronDownIcon, SearchIcon, XIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { ComponentProps, FC, ReactNode, useEffect, useId, useRef, useState } from 'react';

import { MissionModel } from '@/entities/mission/mission.model';
import { mapUsersToSelectOptions } from '@/entities/user/ui/user-select-options';
import {
  MissionObjective,
  MissionOrderBySchema,
  MissionOrderTypeSchema,
  MissionStatus,
  MissionType,
  State,
  type MissionOrderBy,
  type MissionOrderType,
} from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Select, type SelectOption } from '@/shared/ui/atoms/select';
import { cn } from '@/shared/utils/cn';

import { missionsState } from '../state/missions-page.state';
import { MissionSelect } from './mission-select';
import {
  FIELD_CLASS_NAME,
  SEGMENT_CLASS_NAME,
  SEGMENT_GROUP_CLASS_NAME,
  SEGMENT_HEIGHT_CLASS_NAME,
  SEGMENT_PRESSED_CLASS_NAME,
  SOFT_BUTTON_CLASS_NAME,
} from '@/shared/ui/design-system';

export type MissionFiltersState = {
  search: string | null;
  status: MissionStatus | null;
  state: State | null;
  islandId: string | null;
  authorId: string | null;
  reviewerId: string | null;
  minSlots: number | null;
  maxSlots: number | null;
  minSlotsToPlay: number | null;
  missionType: MissionType | null;
  missionObjective: MissionObjective | null;
  orderBy: MissionOrderBy;
  orderType: MissionOrderType;
};

type MissionFiltersProps = {
  filters: MissionFiltersState;
  setFilters: (patch: Partial<MissionFiltersState>) => void;
  onReset: () => void;
};

const INPUT_DELAY_MS = 400;

/** Панель над картками місій: усі елементи на одному непрозорому тлі, щоб не просвічували картинки. */
const BAR_FIELD_CLASS_NAME = 'bg-neutral-800 hover:bg-neutral-700';

const SORT_OPTIONS = [
  { label: 'Спочатку нові', orderBy: 'createdAt', orderType: 'desc' },
  { label: 'Спочатку старі', orderBy: 'createdAt', orderType: 'asc' },
  { label: 'Нещодавно оновлені', orderBy: 'latestVersionUpdatedAt', orderType: 'desc' },
  { label: 'Давно не оновлювані', orderBy: 'latestVersionUpdatedAt', orderType: 'asc' },
];

/** Поле, яке змінює фільтр не після кожної літери, а коли гравець перестав друкувати. */
const DelayedInput: FC<
  Omit<ComponentProps<'input'>, 'value' | 'onChange'> & { value: string; onCommit: (value: string) => void }
> = ({ value, onCommit, className, inputMode, ...props }) => {
  const [draft, setDraft] = useState(value);
  const committed = useRef(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    // Значення змінилося ззовні: скидання фільтрів, кнопка «Назад» або посилання.
    if (value === committed.current) return;

    clearTimeout(timer.current);
    committed.current = value;
    setDraft(value);
  }, [value]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const commit = (nextValue: string) => {
    clearTimeout(timer.current);
    if (nextValue === committed.current) return;

    committed.current = nextValue;
    onCommit(nextValue);
  };

  return (
    <input
      {...props}
      inputMode={inputMode}
      value={draft}
      autoComplete="off"
      className={cn(FIELD_CLASS_NAME, className)}
      onChange={event => {
        // Нуль на початку прибираємо, щоб поле й адреса показували те саме число.
        const nextValue =
          inputMode === 'numeric'
            ? event.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 4)
            : event.target.value;

        setDraft(nextValue);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => commit(nextValue.trim()), INPUT_DELAY_MS);
      }}
      onKeyDown={event => {
        if (event.key === 'Enter') commit(draft.trim());
      }}
    />
  );
};

const FilterField: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <label className="block min-w-0">
    <span className="mb-1 block text-zinc-300">{label}</span>
    {children}
  </label>
);

/** Довгий список із пошуком: карти, автори, перевіряючі. */
const SearchableFilter: FC<{
  label: string;
  placeholder: string;
  options: SelectOption[];
  value: string | null;
  onChange: (value: string | null) => void;
}> = ({ label, placeholder, options, value, onChange }) => {
  const id = useId();
  const selected = options.find(option => option.value === value);

  return (
    <div className="min-w-0">
      <span id={id} className="mb-1 block text-zinc-300">
        {label}
      </span>
      <Select options={options} localSearch resultsClassName="bg-neutral-800" value={value ?? ''} onChange={onChange}>
        <button
          type="button"
          aria-labelledby={`${id} ${id}-value`}
          className={cn(FIELD_CLASS_NAME, 'flex cursor-pointer items-center gap-2 pr-3 text-left hover:bg-white/14')}>
          <span id={`${id}-value`} className="min-w-0 flex-1 truncate [&_.text-neutral-400]:text-white">
            {selected ? (selected.content ?? selected.label) : placeholder}
          </span>
          <ChevronDownIcon aria-hidden className="size-5 shrink-0" />
        </button>
      </Select>
    </div>
  );
};

const toNumber = (value: string) => Number(value) || null;

const findLabel = (options: SelectOption[], value: string) =>
  options.find(option => option.value === value)?.label ?? '…';

export const MissionFilters: FC<MissionFiltersProps> = observer(({ filters, setFilters, onReset }) => {
  const [isOpen, setIsOpen] = useState(false);
  /** Скидання прибирає й те, що вже надруковано, але ще не застосовано. */
  const [resetKey, setResetKey] = useState(0);
  const panelId = useId();
  const islandOptions = missionsState.islandsOptions;
  const authorOptions = mapUsersToSelectOptions(missionsState.authorsPagination.data);
  const reviewerOptions = mapUsersToSelectOptions(missionsState.reviewersPagination.data);

  const chips: { key: keyof MissionFiltersState; label: string | null }[] = [
    {
      key: 'missionObjective' as const,
      label: filters.missionObjective && `Тип бою: ${MissionModel.missionObjectiveLabels[filters.missionObjective]}`,
    },
    {
      key: 'status' as const,
      label: filters.status && `Статус останньої версії: ${MissionModel.statusLabels[filters.status]}`,
    },
    { key: 'state' as const, label: filters.state && `Стан: ${MissionModel.stateLabels[filters.state]}` },
    { key: 'islandId' as const, label: filters.islandId && `Карта: ${findLabel(islandOptions, filters.islandId)}` },
    { key: 'authorId' as const, label: filters.authorId && `Автор: ${findLabel(authorOptions, filters.authorId)}` },
    {
      key: 'reviewerId' as const,
      label: filters.reviewerId && `Перевіряючий: ${findLabel(reviewerOptions, filters.reviewerId)}`,
    },
    { key: 'minSlots' as const, label: filters.minSlots === null ? null : `Слотів від ${filters.minSlots}` },
    { key: 'maxSlots' as const, label: filters.maxSlots === null ? null : `Слотів до ${filters.maxSlots}` },
    {
      key: 'minSlotsToPlay' as const,
      label: filters.minSlotsToPlay === null ? null : `Мін. слотів для гри mVTG: ${filters.minSlotsToPlay}`,
    },
  ].filter(chip => chip.label);

  return (
    <section aria-label="Пошук і фільтри">
      <div key={`bar-${resetKey}`} className="mt-3.5 flex flex-wrap gap-2 sm:mt-5 sm:gap-2.5">
        <div className="relative min-w-0 flex-1 max-lg:basis-full">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-zinc-300"
          />
          <DelayedInput
            type="search"
            aria-label="Назва місії"
            placeholder="Назва місії"
            value={filters.search ?? ''}
            onCommit={search => setFilters({ search: search || null })}
            className={cn(BAR_FIELD_CLASS_NAME, 'pl-11 placeholder:text-zinc-300')}
          />
        </div>

        <div
          role="group"
          aria-label="Тип місії"
          className={cn(SEGMENT_GROUP_CLASS_NAME, BAR_FIELD_CLASS_NAME, 'gap-0.5 max-sm:basis-full')}>
          {[null, MissionType.SG, MissionType.mini].map(type => (
            <button
              key={type ?? 'all'}
              type="button"
              aria-pressed={filters.missionType === type}
              onClick={() => setFilters({ missionType: type })}
              className={cn(
                SEGMENT_CLASS_NAME,
                SEGMENT_PRESSED_CLASS_NAME,
                SEGMENT_HEIGHT_CLASS_NAME,
                'min-w-15 px-3.5 max-sm:flex-1',
              )}>
              {type ? MissionModel.missionTypeLabels[type] : 'Усі'}
            </button>
          ))}
        </div>

        <Button
          type="button"
          variant="secondary"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            SOFT_BUTTON_CLASS_NAME,
            BAR_FIELD_CLASS_NAME,
            'max-sm:flex-1 sm:px-5.5 aria-expanded:border-white/35',
          )}>
          Фільтри
          {chips.length > 0 && (
            <span className="min-w-5.5 rounded-full bg-lime-400 px-1.5 text-sm leading-5.5 text-lime-950 tabular-nums">
              {chips.length}
            </span>
          )}
        </Button>

        <div className="max-lg:flex-1 max-sm:flex-[1.4] lg:w-52.5">
          <MissionSelect
            aria-label="Сортування"
            className={BAR_FIELD_CLASS_NAME}
            value={`${filters.orderBy}-${filters.orderType}`}
            onChange={event => {
              const [orderBy, orderType] = event.target.value.split('-');

              setFilters({
                orderBy: MissionOrderBySchema.parse(orderBy),
                orderType: MissionOrderTypeSchema.parse(orderType),
              });
            }}>
            {SORT_OPTIONS.map(({ label, orderBy, orderType }) => (
              <option key={label} value={`${orderBy}-${orderType}`}>
                {label}
              </option>
            ))}
          </MissionSelect>
        </div>
      </div>

      <div
        id={panelId}
        key={`panel-${resetKey}`}
        className={cn(
          'mt-2.5 gap-x-4 gap-y-3.5 rounded-2xl bg-neutral-900/95 px-3.5 pt-3.5 pb-4.5 sm:grid-cols-2 sm:px-5 sm:pt-4.5 sm:pb-5.5 lg:grid-cols-4',
          isOpen ? 'grid' : 'hidden',
        )}>
        <FilterField label="Тип бою">
          <MissionSelect
            value={filters.missionObjective ?? ''}
            onChange={event => setFilters({ missionObjective: (event.target.value as MissionObjective) || null })}>
            {MissionModel.missionObjectiveOptions.map(({ label, value }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </MissionSelect>
        </FilterField>

        <FilterField label="Статус останньої версії">
          <MissionSelect
            value={filters.status ?? ''}
            onChange={event => setFilters({ status: (event.target.value as MissionStatus) || null })}>
            {MissionModel.statusOptions.map(({ label, value }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </MissionSelect>
        </FilterField>

        <FilterField label="Стан">
          <MissionSelect
            value={filters.state ?? ''}
            onChange={event => setFilters({ state: (event.target.value as State) || null })}>
            {MissionModel.stateOptions.map(({ label, value }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </MissionSelect>
        </FilterField>

        <SearchableFilter
          label="Карта"
          placeholder="Усі карти"
          options={islandOptions}
          value={filters.islandId}
          onChange={islandId => setFilters({ islandId })}
        />
        <SearchableFilter
          label="Автор"
          placeholder="Усі автори"
          options={authorOptions}
          value={filters.authorId}
          onChange={authorId => setFilters({ authorId })}
        />
        <SearchableFilter
          label="Перевіряючий"
          placeholder="Усі перевіряючі"
          options={reviewerOptions}
          value={filters.reviewerId}
          onChange={reviewerId => setFilters({ reviewerId })}
        />

        <fieldset className="min-w-0">
          <legend className="mb-1 text-zinc-300">Кількість слотів</legend>
          <div className="grid grid-cols-2 gap-2">
            <DelayedInput
              inputMode="numeric"
              aria-label="Слотів від"
              placeholder="від"
              value={filters.minSlots?.toString() ?? ''}
              onCommit={value => setFilters({ minSlots: toNumber(value) })}
            />
            <DelayedInput
              inputMode="numeric"
              aria-label="Слотів до"
              placeholder="до"
              value={filters.maxSlots?.toString() ?? ''}
              onCommit={value => setFilters({ maxSlots: toNumber(value) })}
            />
          </div>
        </fieldset>

        <FilterField label="Мін. слотів для гри mVTG">
          <DelayedInput
            inputMode="numeric"
            value={filters.minSlotsToPlay?.toString() ?? ''}
            onCommit={value => setFilters({ minSlotsToPlay: toNumber(value) })}
          />
        </FilterField>
      </div>

      {chips.length > 0 && (
        <ul aria-label="Обрані фільтри" className="mt-3 flex flex-wrap gap-2">
          {chips.map(({ key, label }) => (
            <li key={key}>
              <button
                type="button"
                aria-label={`Прибрати фільтр «${label}»`}
                onClick={() => setFilters({ [key]: null })}
                className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-lime-600/28 px-3 py-1 text-left wrap-anywhere transition-colors outline-none hover:bg-lime-600/45 focus-visible:ring-2 focus-visible:ring-lime-500">
                {label}
                <XIcon aria-hidden className="size-4 shrink-0" />
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => {
                setResetKey(current => current + 1);
                onReset();
              }}
              className="min-h-10 cursor-pointer rounded-lg px-3 text-zinc-300 underline underline-offset-3 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-lime-500">
              Скинути все
            </button>
          </li>
        </ul>
      )}
    </section>
  );
});
