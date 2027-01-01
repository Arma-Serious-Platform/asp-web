'use client';

import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';

import { cn } from '@/shared/utils/cn';
import { FC, PropsWithChildren, ReactNode } from 'react';

export function TooltipProvider({ delay = 0, ...props }: BaseTooltip.Provider.Props) {
  return <BaseTooltip.Provider data-slot="tooltip-provider" delay={delay} {...props} />;
}

export function TooltipPrimitive({ ...props }: BaseTooltip.Root.Props) {
  return <BaseTooltip.Root data-slot="tooltip" {...props} />;
}

export function TooltipTrigger({ ...props }: BaseTooltip.Trigger.Props) {
  return <BaseTooltip.Trigger data-slot="tooltip-trigger" {...props} />;
}

export function TooltipContent({
  className,
  side = 'top',
  sideOffset = 8,
  align = 'center',
  alignOffset = 0,
  children,
  ...props
}: BaseTooltip.Popup.Props & Pick<BaseTooltip.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'>) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        collisionPadding={12}
        className="isolate z-60">
        <BaseTooltip.Popup
          data-slot="tooltip-content"
          className={cn(
            'z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-2.5 rounded-xl bg-[#262a29] px-3.5 py-2.5 text-[0.9375rem] leading-snug text-white shadow-[0_18px_50px_rgba(0,0,0,0.7)] ring-1 ring-white/10 transition-[opacity,scale] duration-150 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none',
            className,
          )}
          {...props}>
          {children}
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}

export const Tooltip: FC<
  PropsWithChildren<{
    copy?: boolean;
    trigger: ReactNode;
  }>
> = ({ trigger, children }) => {
  return (
    <TooltipProvider delay={250}>
      <TooltipPrimitive>
        <TooltipTrigger>{trigger}</TooltipTrigger>
        <TooltipContent>{children}</TooltipContent>
      </TooltipPrimitive>
    </TooltipProvider>
  );
};
