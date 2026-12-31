import { FC, PropsWithChildren, ReactNode } from 'react';
import { CheckIcon } from 'lucide-react';

import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

export const Checkbox: FC<{
  className?: string;
  checked: boolean;
  onClick?: () => void;
}> = ({ checked, className, onClick }) => (
  <span
    className={cn(
      'grid size-5 shrink-0 cursor-pointer place-items-center rounded-md transition-colors',
      checked ? 'bg-lime-600' : 'ring-[1.5px] ring-white/40 ring-inset',
      className,
    )}
    onClick={onClick}>
    {checked && <CheckIcon className="size-3.75 stroke-3 text-white" />}
  </span>
);

type CheckboxRowProps = PropsWithChildren<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  hint?: ReactNode;
}>;

/** Рядок з прапорцем: натискається весь. */
export const CheckboxRow: FC<CheckboxRowProps> = ({ checked, onChange, disabled, hint, children }) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    disabled={disabled}
    className={cn(
      '-mx-3 flex min-h-11 w-[calc(100%+1.5rem)] cursor-pointer items-center gap-3 rounded-[9px] px-3 py-1.5 text-left text-base leading-tight transition-colors hover:bg-white/8 disabled:pointer-events-none disabled:opacity-45',
      checked && 'bg-lime-600/32 font-semibold hover:bg-lime-600/45',
      FOCUS_RING_CLASS_NAME,
      'focus-visible:ring-inset',
    )}
    onClick={() => onChange(!checked)}>
    <Checkbox checked={checked} />
    <span className="min-w-0 flex-1">
      {children}
      {hint && <span className="text-[0.9375rem] text-zinc-400"> {hint}</span>}
    </span>
  </button>
);
