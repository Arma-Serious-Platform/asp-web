'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { useComposedRefs } from '@radix-ui/react-compose-refs';
import { XIcon } from 'lucide-react';

import { POPUP_ICON_BUTTON_CLASS_NAME, SCROLL_CLASS_NAME } from '@/shared/ui/design-system/popup';
import { cn } from '@/shared/utils/cn';
import { DialogPortalTargetRefContext } from './portal-target-context';

const Dialog = DialogPrimitive.Root;

function DialogTrigger(props: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

/** Затемнення малює сам DialogContent. Компонент лишається для вікон, що ставлять його окремо. */
const DialogOverlay = () => null;

export type DialogContentProps = React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean;
  /** Велике вікно з формою: на телефоні займає весь екран. */
  fullScreenOnPhone?: boolean;
  /** Вміст сам ділиться на шапку, прокрутку й підвал. */
  splitLayout?: boolean;
  overlayClassName?: string;
};

/** Вікно по центру екрана, на телефоні внизу на всю ширину. */
const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  (
    {
      className,
      overlayClassName,
      children,
      showCloseButton = true,
      fullScreenOnPhone = false,
      splitLayout = false,
      onOpenAutoFocus,
      ...props
    },
    forwardedRef,
  ) => {
    const contentRef = React.useRef<HTMLDivElement>(null);
    const composedRef = useComposedRefs(forwardedRef, contentRef);

    return (
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          data-slot="dialog-overlay"
          className={cn(
            'fixed inset-0 z-50 flex animate-[shade-in_180ms_ease-out] items-end justify-center bg-black/68 motion-reduce:animate-none sm:items-center sm:p-5 [@media(max-height:479px)]:sm:p-2',
            !fullScreenOnPhone && 'max-sm:pt-7',
            overlayClassName,
          )}>
          <DialogPrimitive.Content
            ref={composedRef}
            data-slot="dialog-content"
            data-window=""
            className={cn(
              'relative flex max-h-full w-full max-w-130 animate-[window-in_220ms_cubic-bezier(0.16,1,0.3,1)] flex-col overflow-hidden rounded-[20px] bg-[#1b1e1d] text-white shadow-[0_24px_80px_rgba(0,0,0,0.6)] outline-none motion-reduce:animate-none max-sm:max-w-none max-sm:animate-[sheet-in_220ms_cubic-bezier(0.16,1,0.3,1)]',
              fullScreenOnPhone ? 'max-sm:h-full max-sm:rounded-none' : 'max-sm:rounded-b-none',
              className,
            )}
            onOpenAutoFocus={event => {
              onOpenAutoFocus?.(event);
              // На телефоні фокус у полі одразу відкрив би клавіатуру.
              if (event.defaultPrevented || !window.matchMedia('(pointer: coarse)').matches) return;
              event.preventDefault();
              contentRef.current?.focus();
            }}
            {...props}>
            <DialogPortalTargetRefContext.Provider value={contentRef}>
              {splitLayout ? (
                children
              ) : (
                <div
                  className={cn(
                    'flex min-h-0 flex-1 flex-col gap-3 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-7 sm:pb-6.5',
                    SCROLL_CLASS_NAME,
                  )}>
                  {children}
                </div>
              )}
            </DialogPortalTargetRefContext.Provider>
            {showCloseButton && (
              <DialogPrimitive.Close
                data-slot="dialog-close"
                aria-label="Закрити"
                className={cn(POPUP_ICON_BUTTON_CLASS_NAME, 'absolute top-3 right-2 z-20 sm:top-5.5 sm:right-4')}>
                <XIcon className="size-5.5" />
              </DialogPrimitive.Close>
            )}
          </DialogPrimitive.Content>
        </DialogPrimitive.Overlay>
      </DialogPrimitive.Portal>
    );
  },
);
DialogContent.displayName = 'DialogContent';

/** Під час прокрутки лишається вгорі вікна. */
function DialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        'sticky top-0 z-10 -mx-4 grid shrink-0 gap-2 bg-[#1b1e1d] px-4 pt-4.5 pb-1 sm:-mx-7 sm:px-7 sm:pt-7',
        className,
      )}
      {...props}
    />
  );
}

/** Кнопки вікна. Під час прокрутки лишаються внизу, `after` закриває відступ під ними. */
function DialogFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        'sticky bottom-0 z-10 -mx-4 mt-1 flex shrink-0 justify-end gap-2 bg-[#1b1e1d] px-4 py-1.5 sm:-mx-7 sm:px-7 after:absolute after:inset-x-0 after:top-full after:h-[calc(1rem+env(safe-area-inset-bottom))] after:bg-[#1b1e1d] sm:after:h-6.5 max-sm:[&>[data-slot=button]]:grow [&>[data-slot=button]]:h-11 [&>[data-slot=button]]:min-w-0 [&>[data-slot=button]]:rounded-lg [&>[data-slot=button]]:px-4 [&>[data-slot=button]]:text-base [&>[data-slot=button]]:font-semibold sm:[&>[data-slot=button]]:px-5.5',
        className,
      )}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        'pr-10 text-[1.4375rem] leading-tight font-bold tracking-tight wrap-anywhere sm:text-[1.5625rem]',
        className,
      )}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn('text-[1.0625rem] text-zinc-300', className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
};
export { DialogPortalTargetRefContext, useDialogPortalTargetRef } from './portal-target-context';
