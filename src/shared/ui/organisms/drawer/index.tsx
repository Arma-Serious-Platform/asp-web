'use client';

import * as React from 'react';

import { SCROLL_CLASS_NAME } from '@/shared/ui/design-system/popup';
import {
  Dialog,
  DialogContent,
  DialogContentProps,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/organisms/dialog';
import { cn } from '@/shared/utils/cn';

const Drawer = Dialog;
const DrawerTrigger = DialogTrigger;
const DrawerTitle = DialogTitle;
const DrawerDescription = DialogDescription;

/** Вікно з формою: шапка й кнопки на місці, прокручується лише форма. На телефоні займає весь екран. */
const DrawerContent = React.forwardRef<HTMLDivElement, DialogContentProps>((props, ref) => (
  <DialogContent ref={ref} splitLayout fullScreenOnPhone {...props} />
));
DrawerContent.displayName = 'DrawerContent';

function DrawerHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <DialogHeader className={cn('mx-0 sm:mx-0', className)} {...props} />;
}

const DrawerBody = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="drawer-body"
    className={cn(
      'flex min-h-0 flex-1 flex-col gap-3.5 px-4 pt-2 pb-6 *:shrink-0 sm:px-7',
      SCROLL_CLASS_NAME,
      className,
    )}
    {...props}
  />
));
DrawerBody.displayName = 'DrawerBody';

function DrawerFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <DialogFooter
      className={cn(
        'mx-0 mt-0 border-t border-white/10 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:mx-0 sm:py-4',
        className,
      )}
      {...props}
    />
  );
}

export { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerBody };
