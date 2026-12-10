import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/shared/utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*="size-"])]:size-4 shrink-0 [&_svg]:shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-lime-700 border-lime-600 text-white hover:bg-lime-600 hover:border-lime-500 active:bg-lime-700/90',
        destructive:
          'bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60',
        outline:
          'bg-transparent border-lime-700 text-lime-300 hover:bg-lime-700/10 hover:text-lime-200 dark:border-lime-600',
        secondary: 'bg-neutral-800 border-neutral-600 text-zinc-100 hover:bg-neutral-700 hover:border-neutral-500',
        'secondary-gold':
          'bg-amber-950/40 border-amber-600 text-amber-300 hover:bg-amber-900/50 hover:border-amber-500 hover:text-amber-200',
        /** Сіра кнопка нових сторінок. */
        soft: 'border-transparent bg-white/10 text-white hover:border-transparent hover:bg-white/20',
        ghost: 'border-transparent bg-transparent text-zinc-200 hover:bg-white/5 hover:border-white/10',
        link: 'border-transparent bg-transparent text-lime-400 underline-offset-4 hover:underline',
      },
      align: {
        left: 'justify-start',
        center: 'justify-center',
        right: 'justify-end',
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-8 gap-1.5 px-3 has-[>svg]:px-2.5 text-sm',
        xs: 'h-8 gap-1.5 px-3 has-[>svg]:px-2.5 text-xs',
        lg: 'h-10 px-6 has-[>svg]:px-4 text-lg',
        /** Нові сторінки: на телефоні під палець, на комп'ютері компактніша. */
        md: 'h-11 rounded-lg px-4 text-base font-semibold has-[>svg]:px-4 sm:h-10',
        icon: 'size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
      align: 'center',
    },
  },
);

export type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

function Button({ className, variant, size, align, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';

  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, align, className }))} {...props} />;
}

export { Button, buttonVariants };
