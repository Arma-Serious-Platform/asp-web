import { ChevronDownIcon } from 'lucide-react';
import { ComponentProps, FC } from 'react';

import { SELECT_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

/** Звичайний список вибору: працює з клавіатури та відкриває рідне меню на телефоні. */
export const MissionSelect: FC<ComponentProps<'select'>> = ({ className, children, ...props }) => (
  <span className="relative block min-w-0">
    <select {...props} className={cn(SELECT_CLASS_NAME, className)}>
      {children}
    </select>
    <ChevronDownIcon aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2" />
  </span>
);
