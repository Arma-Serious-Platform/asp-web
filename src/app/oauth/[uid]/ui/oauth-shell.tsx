import { ArrowLeftRightIcon } from 'lucide-react';
import Image from 'next/image';
import { FC, PropsWithChildren, ReactNode } from 'react';

import { AUTH_MAIN_CLASS_NAME } from '@/app/auth/ui/auth-card';
import { AppTile } from '@/entities/sso/ui/app-tile';
import type { SsoClient } from '@/shared/sdk/sso/sso.api';
import { cn } from '@/shared/utils/cn';

/** The bare page around the sign-in card: no site navigation to wander off to. */
export const OauthShell: FC<{ children: ReactNode; footer?: ReactNode }> = ({ children, footer }) => (
  <div className="relative isolate flex min-h-dvh flex-col text-white">
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-black/45" />
    <header className="flex items-center gap-3 px-4 py-3.5 sm:px-6">
      <Image src="/images/logo.webp" alt="" width={42} height={42} />
      <span className="text-lg font-bold">Virtual Tactical Games</span>
    </header>
    <main className={cn(AUTH_MAIN_CLASS_NAME, 'pt-2.5')}>
      {children}
      {footer && <div className="mt-3.5">{footer}</div>}
    </main>
  </div>
);

/** The app and VTG side by side. */
const AppAndVtgTiles: FC<{ client: SsoClient }> = ({ client }) => (
  <div className="mb-3.5 flex items-center gap-3">
    <AppTile name={client.name} vtg={client.firstParty} />
    <ArrowLeftRightIcon aria-hidden className="size-5 text-zinc-400" />
    <AppTile name="VTG" vtg />
  </div>
);

/** Ліва частина картки: який додаток і чого він хоче. */
export const OauthAppPanel: FC<
  PropsWithChildren<{ client: SsoClient; title: string; text?: ReactNode; isHeading?: boolean }>
> = ({ client, title, text, isHeading = true, children }) => {
  const Title = isHeading ? 'h1' : 'p';

  return (
    <aside className="flex min-w-0 flex-col bg-linear-to-b from-white/7 to-white/2 px-4 py-5 max-lg:rounded-2xl sm:px-8 lg:justify-center lg:border-r lg:border-white/8 lg:py-8.5">
      <AppAndVtgTiles client={client} />
      <Title className="text-[1.6875rem] leading-[1.12] font-extrabold tracking-tight text-balance wrap-anywhere sm:text-[1.75rem] sm:leading-[1.12]">
        {title}
      </Title>
      {text && <p className="mt-1.5 leading-[1.45] wrap-anywhere text-zinc-300">{text}</p>}
      {children}
    </aside>
  );
};

/** Пояснення зі значком під назвою додатка. */
export const OauthPanelNote: FC<{ icon: ReactNode; children: ReactNode }> = ({ icon, children }) => (
  <p className="mt-3.5 grid grid-cols-[auto_minmax(0,1fr)] gap-2.5 text-[15.5px] leading-[1.4] text-zinc-300 [&_b]:font-semibold [&_b]:text-white [&_svg]:mt-0.5 [&_svg]:size-5 [&_svg]:text-lime-400">
    {icon}
    <span className="wrap-anywhere">{children}</span>
  </p>
);
