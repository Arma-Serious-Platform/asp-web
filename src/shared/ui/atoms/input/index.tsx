import * as React from 'react';
import { CalendarIcon, SearchIcon, XIcon } from 'lucide-react';
import dayjs from 'dayjs';

import { cn } from '@/shared/utils/cn';
import { formatNumericValue } from '@/shared/utils/string';
import { Calendar } from '@/shared/ui/atoms/calendar';
import { Field, FIELD_ROW_CLASS_NAME } from '@/shared/ui/atoms/field';
import { PopoverRoot, PopoverTrigger, PopoverContent } from '@/shared/ui/moleculas/popover';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  searchIcon?: boolean;
  closeIcon?: boolean;
  error?: string;
  label?: React.ReactNode;
  mapSetValue?: (value: string) => string;
}

type NumericInputProps = InputProps & {
  canBeZeroAtTheStart?: boolean;
  float?: number;
};

const NumericInput = React.forwardRef<HTMLInputElement, NumericInputProps>(
  ({ onChange, canBeZeroAtTheStart = true, float, ...props }, ref) => {
    const onChangeValue = (e: React.ChangeEvent<HTMLInputElement>) => {
      const initialValue = e.target.value;
      const formattedValue = formatNumericValue(initialValue, props.min, props.max, canBeZeroAtTheStart, float);

      e.target.value = formattedValue;

      if (onChange) onChange(e);
    };

    return (
      <Input
        ref={ref}
        type="text"
        inputMode="decimal"
        onChange={onChangeValue}
        min={0}
        mapSetValue={value => formatNumericValue(value, props.min, props.max, canBeZeroAtTheStart, float)}
        {...props}
      />
    );
  },
);

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { className, type, value: propValue, onChange, searchIcon, closeIcon, error, mapSetValue, label, id, ...props },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const [value, setValue] = React.useState(propValue || '');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (mapSetValue) {
        setValue(mapSetValue(e.target.value));
      } else {
        setValue(e.target.value);
      }

      if (onChange) onChange(e);
    };

    React.useEffect(() => {
      setValue(propValue || '');
    }, [propValue]);

    return (
      <Field label={label} error={error} id={inputId}>
        <div className="relative">
          {searchIcon && (
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-zinc-300" />
          )}
          <input
            ref={ref}
            id={inputId}
            type={type}
            value={value}
            onChange={handleChange}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-error` : undefined}
            className={cn(
              FIELD_ROW_CLASS_NAME,
              'block scheme-dark',
              searchIcon && 'pl-10.5',
              closeIcon && 'pr-11',
              className,
            )}
            {...props}
          />

          {value && closeIcon && (
            <button
              type="button"
              aria-label="Очистити"
              className="absolute inset-y-0 right-0 grid w-11 cursor-pointer place-items-center rounded-lg text-zinc-300 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-lime-500"
              onClick={e => {
                e.preventDefault();

                setValue('');
                if (onChange)
                  onChange({
                    target: { value: '' },
                  } as React.ChangeEvent<HTMLInputElement>);
              }}>
              <XIcon className="size-4.5" />
            </button>
          )}
        </div>
      </Field>
    );
  },
);

type DateInputProps = {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onBlur?: () => void;
  mode?: 'date' | 'datetime-local';
  label?: React.ReactNode;
  error?: string;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  /** Раніше цієї дати обрати не можна. */
  minDate?: Date;
};

const VALUE_FORMAT = { date: 'YYYY-MM-DD', 'datetime-local': 'YYYY-MM-DDTHH:mm' } as const;

/** Дата з календарем. Значення таке саме, як у рідного поля дати. */
const DateInput = React.forwardRef<HTMLButtonElement, DateInputProps>(
  ({ value, onChange, onBlur, mode = 'date', label, error, placeholder, name, disabled, className, minDate }, ref) => {
    const id = React.useId();
    const [open, setOpen] = React.useState(false);
    const parsed = value ? dayjs(value) : null;
    const date = parsed?.isValid() ? parsed : null;
    const withTime = mode === 'datetime-local';
    const text = date?.format(withTime ? 'DD.MM.YYYY HH:mm' : 'DD.MM.YYYY');
    const emptyText = placeholder || (withTime ? 'Оберіть дату та час' : 'Оберіть дату');
    const title = typeof label === 'string' ? label : emptyText;

    const emit = (next: dayjs.Dayjs | null) =>
      onChange?.({
        target: { value: next?.format(VALUE_FORMAT[mode]) ?? '', name },
      } as React.ChangeEvent<HTMLInputElement>);

    return (
      <Field label={label} error={error} id={id}>
        <PopoverRoot open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <DateButton
              ref={ref}
              id={id}
              text={text}
              placeholder={emptyText}
              hasLabel={Boolean(label)}
              invalid={Boolean(error)}
              disabled={disabled}
              className={className}
              onBlur={onBlur}
            />
          </PopoverTrigger>
          <PopoverContent title={title} align="start" className="w-auto p-0">
            <Calendar
              mode="single"
              autoFocus
              defaultMonth={date?.toDate()}
              selected={date?.toDate()}
              disabled={minDate && { before: minDate }}
              onSelect={selected => {
                if (!selected) return emit(null);

                const day = dayjs(selected);
                emit(withTime && date ? day.hour(date.hour()).minute(date.minute()) : day);
                if (!withTime) setOpen(false);
              }}
            />
            {withTime && date && (
              <div className="px-3 pb-3">
                <Input
                  type="time"
                  label="Час"
                  value={date.format('HH:mm')}
                  onChange={e => {
                    const [hours, minutes] = e.target.value.split(':').map(Number);
                    if (!isNaN(hours) && !isNaN(minutes)) emit(date.hour(hours).minute(minutes));
                  }}
                />
              </div>
            )}
          </PopoverContent>
        </PopoverRoot>
      </Field>
    );
  },
);

type DateButtonProps = React.ComponentProps<'button'> & {
  text?: string;
  placeholder: string;
  hasLabel: boolean;
  invalid: boolean;
};

/** Кнопка, що виглядає як поле й відкриває календар. */
function DateButton({ id, text, placeholder, hasLabel, invalid, className, ...props }: DateButtonProps) {
  return (
    <button
      type="button"
      id={id}
      aria-labelledby={hasLabel ? `${id}-label ${id}` : undefined}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${id}-error` : undefined}
      className={cn(
        FIELD_ROW_CLASS_NAME,
        'flex cursor-pointer items-center gap-2 text-left data-[state=open]:ring-2 data-[state=open]:ring-lime-500',
        className,
      )}
      {...props}>
      <span className={cn('min-w-0 flex-1 truncate', !text && 'text-zinc-400')}>{text ?? placeholder}</span>
      <CalendarIcon className="size-4.5 shrink-0 text-zinc-300" />
    </button>
  );
}

DateInput.displayName = 'DateInput';

Input.displayName = 'Input';
NumericInput.displayName = 'NumericInput';

export { Input, NumericInput, DateInput };
