import { LoaderIcon } from 'lucide-react';
import Link from 'next/link';
import { ComponentProps, FC, PropsWithChildren } from 'react';

import { ROUTES } from '@/shared/config/routes';
import { Button } from '@/shared/ui/atoms/button';
import {
  FOCUS_RING_CLASS_NAME,
  SEGMENT_CLASS_NAME,
  SEGMENT_GROUP_CLASS_NAME,
  SEGMENT_HEIGHT_CLASS_NAME,
} from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

export const AUTH_BUTTON_CLASS_NAME = 'h-11.5 text-[17px] sm:h-11.5';

export const AUTH_LINK_CLASS_NAME = cn(
  'cursor-pointer rounded-sm font-semibold text-lime-400 underline-offset-3 hover:underline disabled:opacity-50',
  FOCUS_RING_CLASS_NAME,
);

/** Зелене текстове посилання. На телефоні має більшу зону натискання. */
export const AuthLink: FC<ComponentProps<typeof Link>> = ({ className, ...props }) => (
  <Link data-slot="button" className={cn(AUTH_LINK_CLASS_NAME, className)} {...props} />
);

/** Зона натискання для окремого посилання чи кнопки: більша на телефоні, місця не займає. */
export const AUTH_TAP_AREA_CLASS_NAME = 'max-sm:-my-3 max-sm:inline-block max-sm:py-3';

export const SubmitButton: FC<PropsWithChildren<{ isLoading: boolean }>> = ({ isLoading, children }) => (
  <Button type="submit" size="md" disabled={isLoading} className={cn(AUTH_BUTTON_CLASS_NAME, 'mt-0.5 w-full')}>
    {isLoading ? (
      <>
        <LoaderIcon aria-hidden className="size-5 animate-spin" />
        <span className="sr-only">Зачекайте</span>
      </>
    ) : (
      children
    )}
  </Button>
);

/** Кнопка-посилання під підсумком. */
export const AuthButtonLink: FC<ComponentProps<typeof Link> & { isSecondary?: boolean }> = ({
  isSecondary,
  className,
  ...props
}) => (
  <Button
    asChild
    size="md"
    variant={isSecondary ? 'soft' : 'default'}
    className={cn(AUTH_BUTTON_CLASS_NAME, 'flex-1', className)}>
    <Link {...props} />
  </Button>
);

/** Одна кнопка займає всю ширину, дві діляться порівну. */
export const AuthActions: FC<PropsWithChildren> = ({ children }) => (
  <div className="mt-5 flex flex-col gap-2.5 *:shrink-0 *:grow *:basis-auto min-[480px]:flex-row min-[480px]:*:basis-0">
    {children}
  </div>
);

const TABS = [
  { label: 'Вхід', href: ROUTES.auth.login },
  { label: 'Реєстрація', href: ROUTES.auth.signup },
];

export const AuthTabs: FC<{ current: 'login' | 'signup' }> = ({ current }) => (
  <nav aria-label="Вхід або реєстрація" className={cn(SEGMENT_GROUP_CLASS_NAME, 'mb-5')}>
    {TABS.map(({ label, href }) => (
      <Link
        key={href}
        href={href}
        data-slot="button"
        aria-current={href === ROUTES.auth[current] ? 'page' : undefined}
        className={cn(
          SEGMENT_CLASS_NAME,
          SEGMENT_HEIGHT_CLASS_NAME,
          'grid flex-1 place-items-center aria-[current=page]:bg-white/16 aria-[current=page]:text-white sm:h-9.5',
        )}>
        {label}
      </Link>
    ))}
  </nav>
);
