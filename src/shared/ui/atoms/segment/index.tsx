import { ReactNode, useId } from 'react';

import { Field } from '@/shared/ui/atoms/field';
import { SEGMENT_CLASS_NAME, SEGMENT_GROUP_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

export type SegmentOption<T extends string> = {
  value: T;
  label: ReactNode;
  disabled?: boolean;
  /** Чому варіант недоступний. */
  title?: string;
  /** Класи обраного варіанта, наприклад колір сторони. */
  activeClassName?: string;
};

type SegmentProps<T extends string> = {
  label: string;
  options: SegmentOption<T>[];
  value: T | '' | null;
  onChange: (value: T) => void;
  error?: string;
  className?: string;
  groupClassName?: string;
};

/** Вибір одного з кількох варіантів, які видно одразу. */
export function Segment<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
  className,
  groupClassName,
}: SegmentProps<T>) {
  const id = useId();

  return (
    <Field error={error} className={className}>
      <span id={id} className="mb-1 block text-[0.9375rem] leading-tight font-semibold">
        {label}
      </span>
      <div role="group" aria-labelledby={id} className={cn(SEGMENT_GROUP_CLASS_NAME, groupClassName)}>
        {options.map(option => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            disabled={option.disabled}
            title={option.title}
            className={cn(
              SEGMENT_CLASS_NAME,
              'flex min-h-9.5 min-w-0 shrink grow basis-0 items-center justify-center gap-2 px-2 py-1 text-base leading-tight wrap-anywhere disabled:pointer-events-none disabled:opacity-40',
              option.value === value && cn('bg-lime-700/55 text-white', option.activeClassName),
            )}
            onClick={() => onChange(option.value)}>
            {option.label}
          </button>
        ))}
      </div>
    </Field>
  );
}
