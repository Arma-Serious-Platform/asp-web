'use client';

import * as React from 'react';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { DayPicker, getDefaultClassNames } from 'react-day-picker';
import { uk } from 'react-day-picker/locale';

import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

const NAV_BUTTON_CLASS_NAME = `grid size-10 cursor-pointer place-items-center rounded-[9px] transition-colors hover:bg-white/12 aria-disabled:pointer-events-none aria-disabled:opacity-25 ${FOCUS_RING_CLASS_NAME}`;

const DAY_BUTTON_CLASS_NAME = `h-10 w-full min-w-10 cursor-pointer rounded-[9px] tabular-nums transition-colors hover:bg-white/12 disabled:pointer-events-none in-data-sheet:h-11.5 ${FOCUS_RING_CLASS_NAME}`;

function Calendar({ className, classNames, showOutsideDays = true, components, ...props }: CalendarProps) {
  const defaults = getDefaultClassNames();

  return (
    <DayPicker
      locale={uk}
      showOutsideDays={showOutsideDays}
      className={cn('px-3 pt-2.5 pb-3 text-base', className)}
      classNames={{
        root: defaults.root,
        months: 'relative',
        month: 'grid gap-1',
        nav: 'absolute inset-x-0 top-0 flex justify-between',
        button_previous: NAV_BUTTON_CLASS_NAME,
        button_next: NAV_BUTTON_CLASS_NAME,
        month_caption: 'flex h-10 items-center justify-center',
        caption_label: 'text-lg font-bold select-none first-letter:uppercase',
        month_grid: 'w-full border-collapse',
        weekdays: 'flex gap-0.5',
        weekday: 'min-w-10 flex-1 py-1 text-sm font-normal text-zinc-400 select-none',
        week: 'mt-0.5 flex gap-0.5',
        day: 'min-w-10 flex-1 p-0 text-center select-none',
        day_button: DAY_BUTTON_CLASS_NAME,
        today: '[&>button]:ring-[1.5px] [&>button]:ring-white/35 [&>button]:ring-inset',
        outside: 'text-zinc-400',
        disabled: 'text-zinc-600',
        selected: 'text-white [&>button]:bg-lime-700 [&>button]:font-bold [&>button]:hover:bg-lime-600',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ className: chevronClassName, orientation }) => {
          const Icon =
            orientation === 'left' ? ChevronLeftIcon : orientation === 'right' ? ChevronRightIcon : ChevronDownIcon;

          return <Icon className={cn('size-5', chevronClassName)} />;
        },
        ...components,
      }}
      {...props}
    />
  );
}

Calendar.displayName = 'Calendar';

export { Calendar };
