import { FC, KeyboardEvent, ReactNode, memo, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { CheckIcon, ChevronDownIcon, SearchIcon } from 'lucide-react';

import { Checkbox } from '@/shared/ui/atoms/checkbox';
import { Field, FIELD_ROW_CLASS_NAME } from '@/shared/ui/atoms/field';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { POPUP_ROW_CLASS_NAME, SCROLL_CLASS_NAME } from '@/shared/ui/design-system/popup';
import { PopoverContent, PopoverRoot, PopoverTrigger, useIsSheet } from '@/shared/ui/moleculas/popover';
import { cn } from '@/shared/utils/cn';

export type SelectOption = {
  label: string;
  value: string;
  /** Custom row / trigger content; `label` is used for search and multi-select summary. */
  content?: ReactNode;
  /** Extra text for local search; defaults to `label`. */
  searchText?: string;
};

const getOptionSearchText = (option: SelectOption) => (option.searchText ?? option.label).toLowerCase();

type BaseSelectProps = {
  options: SelectOption[];
  isLoading?: boolean;
  error?: string;
  /** Своя кнопка замість поля. */
  children?: ReactNode;
  label?: ReactNode;
  /** Заголовок списку на телефоні, якщо підпис поля не текст або його немає. */
  title?: string;
  localSearch?: boolean;
  disabled?: boolean;
  className?: string;
  resultsClassName?: string;
  placeholder?: string;
  onSearch?: (value: string) => void;
  closeOnSelect?: boolean;
  onOpenChange?: (open: boolean) => void;
};

type SingleSelectProps = BaseSelectProps & {
  multiple?: false;
  value: string | null;
  onChange: (value: string | null) => void;
  /** Значення обов'язкове: повторне натискання на обране його не знімає. */
  required?: boolean;
  /** Перший пункт, що знімає вибір: «Усі статуси». */
  clearLabel?: string;
  summary?: never;
  canReset?: never;
};

type MultipleSelectProps = BaseSelectProps & {
  multiple: true;
  value: string[];
  onChange: (value: string[]) => void;
  required?: never;
  clearLabel?: never;
  /** Текст у полі замість переліку обраного, коли сам перелік показано поруч. */
  summary?: string;
  /** Кнопка «Скинути» знімає все обране. Не вмикайте, якщо кожна зміна одразу йде на сервер. */
  canReset?: boolean;
};

type RowProps = {
  id: string;
  index: number;
  option: SelectOption;
  isSelected: boolean;
  isActive: boolean;
  multiple?: boolean;
  onPick: (option: SelectOption) => void;
  onHover: (index: number) => void;
};

const Row = memo(({ id, index, option, isSelected, isActive, multiple, onPick, onHover }: RowProps) => (
  <div
    id={id}
    role="option"
    aria-selected={isSelected}
    className={cn(
      POPUP_ROW_CLASS_NAME,
      'mt-0.5 [contain-intrinsic-size:auto_2.5rem] [content-visibility:auto] first:mt-0',
      isActive && 'bg-white/10',
      !multiple && isSelected && (isActive ? 'bg-lime-600/45 font-semibold' : 'bg-lime-600/32 font-semibold'),
    )}
    onClick={() => onPick(option)}
    onMouseMove={isActive ? undefined : () => onHover(index)}>
    {multiple && <Checkbox checked={isSelected} />}
    <span className="min-w-0 flex-1">{option.content ?? option.label}</span>
    {!multiple && isSelected && <CheckIcon className="size-4.5 shrink-0 stroke-[2.6] text-lime-400" />}
  </div>
));
Row.displayName = 'SelectRow';

const Skeleton = () => (
  <div role="status" aria-label="Завантаження" className="grid gap-5 px-4.5 py-3">
    {[100, 62, 80, 62, 100, 62].map((width, index) => (
      <span
        key={index}
        style={{ width: `${width}%` }}
        className="h-4 animate-pulse rounded-[5px] bg-white/10 motion-reduce:animate-none"
      />
    ))}
  </div>
);

const Select: FC<SingleSelectProps | MultipleSelectProps> = props => {
  const {
    isLoading = false,
    label,
    title,
    children,
    error,
    options,
    localSearch,
    disabled,
    placeholder,
    className,
    resultsClassName,
    onSearch,
    onOpenChange,
  } = props;
  const { multiple, required, clearLabel, summary } = props;
  const canReset = props.canReset && props.value.length > 0;
  const closeOnSelect = props.closeOnSelect ?? !multiple;
  const hasSearch = Boolean(onSearch || localSearch);

  const id = useId();
  const listId = `${id}-list`;
  const listRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const typedRef = useRef({ text: '', at: 0 });
  const isSheet = useIsSheet();

  const [savedOptions, setSavedOptions] = useState<SelectOption[]>([]);
  const [searchValue, setSearchValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const isSelected = (option: SelectOption) =>
    props.multiple ? props.value.includes(option.value) : (props.value ?? '') === option.value;

  const allKnownOptions = useMemo(
    () => [...options, ...savedOptions.filter(o => !options.some(o2 => o2.value === o.value))],
    [options, savedOptions],
  );

  const visibleOptions = useMemo(() => {
    const query = localSearch && !onSearch ? searchValue.trim().toLowerCase() : '';
    if (query) return allKnownOptions.filter(option => getOptionSearchText(option).includes(query));

    return clearLabel ? [{ label: clearLabel, value: '' }, ...allKnownOptions] : allKnownOptions;
  }, [allKnownOptions, searchValue, localSearch, onSearch, clearLabel]);

  const selectedOptions = allKnownOptions.filter(isSelected);
  const text = multiple
    ? (summary ?? selectedOptions.map(option => option.label).join(', '))
    : (selectedOptions[0]?.content ?? selectedOptions[0]?.label ?? clearLabel);

  const handleOpenChange = (open: boolean) => {
    if (disabled && open) return;

    if (open) {
      const index = multiple ? 0 : visibleOptions.findIndex(isSelected);
      setActiveIndex(Math.max(0, index));
    } else if (searchValue) {
      setSearchValue('');
      onSearch?.('');
    }

    setIsOpen(open);
    onOpenChange?.(open);
  };

  useEffect(() => {
    if (disabled && isOpen) handleOpenChange(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled, isOpen]);

  const pick = (option: SelectOption) => {
    if (disabled) return;

    if (props.multiple === true) {
      const next = props.value.includes(option.value)
        ? props.value.filter(item => item !== option.value)
        : [...props.value, option.value];

      setSavedOptions(allKnownOptions.filter(item => next.includes(item.value)));
      props.onChange(next);
    } else if (props.clearLabel && !option.value) {
      setSavedOptions([]);
      props.onChange(null);
    } else if (props.value !== option.value) {
      setSavedOptions([option]);
      props.onChange(option.value);
    } else if (!required) {
      setSavedOptions([]);
      props.onChange(null);
    }

    if (closeOnSelect) handleOpenChange(false);
  };

  // Рядки запам'ятовуються: у списку може бути тисяча гравців.
  const pickRef = useRef(pick);
  pickRef.current = pick;
  const handlePick = useCallback((option: SelectOption) => pickRef.current(option), []);

  const getRow = (index: number) => document.getElementById(`${listId}-${index}`);

  const moveTo = (index: number) => {
    if (!visibleOptions.length) return;

    const next = (index + visibleOptions.length) % visibleOptions.length;
    setActiveIndex(next);
    getRow(next)?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };

  const moveByLetters = (letter: string) => {
    const now = Date.now();
    const typed = now - typedRef.current.at < 700 ? typedRef.current.text + letter : letter;
    typedRef.current = { text: typed, at: now };

    const index = visibleOptions.findIndex(option => option.label.toLowerCase().startsWith(typed));
    if (index >= 0) moveTo(index);
  };

  const handleListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const isSearch = event.target === searchRef.current;
    const { key } = event;

    if (key === 'ArrowDown') moveTo(activeIndex + 1);
    else if (key === 'ArrowUp') moveTo(activeIndex - 1);
    else if (key === 'Home' && !searchValue) moveTo(0);
    else if (key === 'End' && !searchValue) moveTo(visibleOptions.length - 1);
    else if (key === 'Enter' || (key === ' ' && !isSearch)) {
      const option = visibleOptions[activeIndex];
      if (option) pick(option);
    } else if (key === 'Tab' && !multiple) handleOpenChange(false);
    else if (key.length === 1 && !isSearch && !event.ctrlKey && !event.metaKey && !event.altKey) {
      moveByLetters(key.toLowerCase());
    } else return;

    event.preventDefault();
    event.stopPropagation();
  };

  const handleOpenAutoFocus = (event: Event) => {
    event.preventDefault();
    // На телефоні фокус у пошуку одразу відкрив би клавіатуру поверх списку.
    (hasSearch && !isSheet ? searchRef.current : listRef.current)?.focus({ preventScroll: true });

    // Висота списку відома лише після того, як вікно стане на місце.
    requestAnimationFrame(() => {
      const list = listRef.current;
      const row = getRow(activeIndex);
      if (!list || !row) return;

      list.scrollTo({ top: row.offsetTop - (list.clientHeight - row.offsetHeight) / 2, behavior: 'instant' });
    });
  };

  const listTitle = title ?? (typeof label === 'string' ? label : placeholder);
  const activeRowId = visibleOptions.length ? `${listId}-${activeIndex}` : undefined;

  const trigger = children ?? (
    <button
      type="button"
      id={id}
      role="combobox"
      aria-label={label ? undefined : listTitle}
      aria-labelledby={label ? `${id}-label ${id}` : undefined}
      aria-required={required}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      className={cn(
        FIELD_ROW_CLASS_NAME,
        'group flex cursor-pointer items-center gap-2 pr-3 text-left data-[state=open]:ring-2 data-[state=open]:ring-lime-500',
        className,
      )}
      onKeyDown={event => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        handleOpenChange(true);
      }}>
      <span
        className={cn(
          'min-w-0 flex-1 truncate',
          (!selectedOptions.length || summary) && !clearLabel && 'text-zinc-400',
        )}>
        {text || placeholder || 'Оберіть'}
      </span>
      {props.multiple && !summary && props.value.length > 1 && (
        <span className="min-w-5.5 shrink-0 rounded-full bg-lime-400 px-1.5 text-center text-sm leading-5.5 font-semibold text-lime-950">
          {props.value.length}
        </span>
      )}
      <ChevronDownIcon className="size-4.5 shrink-0 text-zinc-300 transition-transform group-data-[state=open]:rotate-180" />
    </button>
  );

  const control = (
    <PopoverRoot open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild aria-haspopup="listbox" disabled={disabled}>
        {trigger}
      </PopoverTrigger>
      <PopoverContent
        title={listTitle}
        align="start"
        className={cn(
          'flex max-h-[min(22rem,var(--radix-popover-content-available-height))] flex-col p-0',
          children ? 'w-64' : 'w-(--radix-popover-trigger-width) min-w-55',
        )}
        onOpenAutoFocus={handleOpenAutoFocus}>
        <div className="flex min-h-0 flex-1 flex-col" onKeyDown={handleListKeyDown}>
          {hasSearch && (
            <div className="relative shrink-0 px-1.5 pt-1.5">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-4.5 mt-0.75 size-5 -translate-y-1/2 text-zinc-300" />
              <input
                ref={searchRef}
                type="text"
                role="combobox"
                aria-expanded
                aria-controls={listId}
                aria-activedescendant={activeRowId}
                aria-label={listTitle ? `Пошук: ${listTitle}` : 'Пошук'}
                placeholder="Пошук"
                autoComplete="off"
                value={searchValue}
                className={cn(
                  'h-10 w-full rounded-[9px] bg-black/35 pr-3 pl-10 text-base placeholder:text-zinc-400 in-data-sheet:h-11.5',
                  FOCUS_RING_CLASS_NAME,
                )}
                onChange={event => {
                  setSearchValue(event.target.value);
                  setActiveIndex(0);
                  onSearch?.(event.target.value);
                }}
              />
            </div>
          )}

          <div
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-label={listTitle}
            aria-multiselectable={multiple}
            aria-busy={isLoading}
            aria-activedescendant={activeRowId}
            className={cn(
              'relative min-h-0 flex-1 p-1.5 outline-none in-data-sheet:pb-3',
              SCROLL_CLASS_NAME,
              resultsClassName,
            )}>
            {isLoading ? (
              <Skeleton />
            ) : visibleOptions.length ? (
              visibleOptions.map((option, index) => (
                <Row
                  key={option.value}
                  id={`${listId}-${index}`}
                  index={index}
                  option={option}
                  isSelected={isSelected(option)}
                  isActive={index === activeIndex}
                  multiple={multiple}
                  onPick={handlePick}
                  onHover={setActiveIndex}
                />
              ))
            ) : (
              <p role="status" className="px-4 py-5.5 text-center text-zinc-300">
                <b className="block text-white">Нічого не знайдено</b>
                {searchValue && `За запитом «${searchValue}»`}
              </p>
            )}
          </div>
        </div>

        {props.multiple && (canReset || isSheet) && (
          <div className="flex shrink-0 justify-between gap-2 border-t border-white/10 p-1.5">
            {canReset && (
              <button
                type="button"
                className={cn(
                  'h-10 cursor-pointer rounded-[9px] px-3.5 font-semibold hover:bg-white/10 in-data-sheet:h-11.5',
                  FOCUS_RING_CLASS_NAME,
                )}
                onClick={() => {
                  setSavedOptions([]);
                  props.onChange([]);
                  listRef.current?.focus();
                }}>
                Скинути
              </button>
            )}
            {isSheet && (
              <button
                type="button"
                className={cn(
                  'h-11.5 flex-1 cursor-pointer rounded-[9px] bg-lime-700 px-3.5 font-semibold hover:bg-lime-600',
                  FOCUS_RING_CLASS_NAME,
                )}
                onClick={() => handleOpenChange(false)}>
                Готово
              </button>
            )}
          </div>
        )}
      </PopoverContent>
    </PopoverRoot>
  );

  if (children) return control;

  return (
    <Field label={label} error={error} id={id}>
      {control}
    </Field>
  );
};

export { Select };
