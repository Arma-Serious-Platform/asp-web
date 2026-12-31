'use client';

import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';

import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'inline-flex h-6.5 w-11 shrink-0 cursor-pointer items-center rounded-full px-0.75 transition-colors disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-lime-600 data-[state=unchecked]:bg-white/18',
        FOCUS_RING_CLASS_NAME,
        className,
      )}
      {...props}>
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-4.5"
      />
    </SwitchPrimitive.Root>
  );
}

type SwitchRowProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: React.ReactNode;
  hint?: React.ReactNode;
  disabled?: boolean;
};

/** Перемикач із підписом: натискається весь рядок. */
function SwitchRow({ checked, onChange, title, hint, disabled }: SwitchRowProps) {
  return (
    <label className="flex min-h-12 w-full cursor-pointer items-center gap-3 leading-tight has-disabled:cursor-not-allowed has-disabled:opacity-60">
      <Switch checked={checked} disabled={disabled} onCheckedChange={onChange} />
      <span className="min-w-0">
        <span className="block font-semibold">{title}</span>
        {hint && <span className="block text-[0.9375rem] text-zinc-400">{hint}</span>}
      </span>
    </label>
  );
}

export { Switch, SwitchRow };
