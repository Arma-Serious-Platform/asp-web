'use client';

import { getSiteLogo } from '@/shared/lib/site-logo';
import { session } from '@/entities/session/session.state';
import { ScheduleInfo } from '@/widgets/layout/header/ui/schedule-info';
import { MobileUpcomingGames, UpcomingGames } from '@/widgets/layout/header/ui/upcoming-games';
import { MonobankJar, MonobankJarProgress, SupportProjectButton } from '@/widgets/layout/header/ui/monobank-jar';
import { View } from '@/features/view';
import { ROUTES } from '@/shared/config/routes';
import { Link } from '@/shared/ui/atoms/link';
import { FOCUS_RING_CLASS_NAME } from '@/shared/ui/design-system';

import { MenuIcon, XIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import Image from 'next/image';

import { FC, useEffect, useRef, useState } from 'react';

import { cn } from '@/shared/utils/cn';
import { env } from '@/shared/config/env';
import { Social } from '@/widgets/layout/ui/social-links';
import { headerState } from './state/header.state';
import { AccountMenu, MobileAccount } from './ui/account-menu';
import { NotificationsBell } from '@/widgets/notifications';

export type HeaderProps = {
  enableScrollVisibility?: boolean;
};

const PrimaryLinks: FC<{
  className?: string;
  activeClassName?: string;
  onClick?: () => void;
}> = observer(({ className, activeClassName, onClick }) => {
  const linkProps = { className, activeClassName, onClick, 'data-slot': 'button' } as const;

  return (
    <>
      {session.canAccessHeadquarters && (
        <Link {...linkProps} href={ROUTES.hq.plans}>
          Штаб
        </Link>
      )}
      {!session.canAccessHeadquarters && (
        <Link {...linkProps} href={ROUTES.home}>
          Грати
        </Link>
      )}
      <Link {...linkProps} href={ROUTES.rules}>
        Правила
      </Link>

      {env.isLanding && (
        <Link
          {...linkProps}
          href="https://docs.google.com/spreadsheets/d/1WAqlUvOtcD-SQr2ebIzxh0ZJgXq1_7IpKHT6u-duSec/edit?gid=525821223#gid=525821223">
          Анонси
        </Link>
      )}

      {!env.isLanding && (
        <Link {...linkProps} href={ROUTES.weekends}>
          Анонси
        </Link>
      )}

      {!env.isLanding && session.isAuthorized && (
        <Link {...linkProps} href={ROUTES.missions.root}>
          Місії
        </Link>
      )}

      {!env.isLanding && (
        <Link {...linkProps} href={ROUTES.squads}>
          Загони
        </Link>
      )}
      <a
        data-slot="button"
        className={className}
        href="https://replays.vtg.in.ua"
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}>
        Реплеї
      </a>
      <a
        data-slot="button"
        className={className}
        href="https://stats.replays.vtg.in.ua"
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}>
        Статистика
      </a>
    </>
  );
});

const SecondaryLinks: FC<{ className?: string; onClick?: () => void }> = ({ className, onClick }) => {
  return (
    <>
      <a data-slot="button" className={className} href={ROUTES.installationGuide} onClick={onClick}>
        Почати грати
      </a>

      <a
        data-slot="button"
        className={className}
        href="https://feedback.vtg.in.ua"
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}>
        Баг-трекер
      </a>

      <a
        data-slot="button"
        className={className}
        href="https://wiki.vtg.in.ua/"
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}>
        Wiki
      </a>

      <a
        data-slot="button"
        className={className}
        href="https://arma-plan-maker.com"
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}>
        Plan Maker
      </a>
    </>
  );
};

const GuestLinks: FC<{ className?: string; activeClassName?: string }> = observer(({ className, activeClassName }) => {
  if (!session.isSessionReady || (session.isAuthorized && session.user?.data)) return null;

  return (
    <>
      <Link data-slot="button" className={className} activeClassName={activeClassName} href={ROUTES.auth.login}>
        Увійти
      </Link>
      <Link data-slot="button" className={className} activeClassName={activeClassName} href={ROUTES.auth.signup}>
        Реєстрація
      </Link>
    </>
  );
});

const ICON_BUTTON_CLASS_NAME = cn(
  FOCUS_RING_CLASS_NAME,
  'grid size-11 shrink-0 cursor-pointer place-items-center rounded-[10px] text-zinc-200 transition-colors hover:bg-white/10 focus-visible:ring-inset',
);

export const MobileMenu = observer(() => {
  const { isOpen, close } = headerState.mobileMenu;
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    window.document.body.style.overflow = isOpen ? 'hidden' : '';
    if (!isOpen) return;

    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) close();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, close]);

  useEffect(() => {
    return () => headerState.mobileMenu.close();
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Меню"
      inert={!isOpen}
      className={cn(
        'fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-[#121514] transition-transform duration-300',
        {
          'translate-x-full': !isOpen,
        },
      )}>
      <div className="mx-auto w-full max-w-xl px-3.5 [&_.paper]:border-0 [&_.paper]:bg-white/5.5 [&_.paper]:p-1.5 [&_.paper]:shadow-none">
        <div className="flex h-16 items-center justify-between">
          <Link className="w-fit shrink-0" href={ROUTES.home} onClick={close}>
            <Image priority src={getSiteLogo()} width={64} height={64} alt="VTG, на головну" />
          </Link>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Закрити меню"
            className={cn(ICON_BUTTON_CLASS_NAME, '-mr-2')}
            onClick={close}>
            <XIcon className="size-6" />
          </button>
        </div>

        <View.Condition if={!env.isLanding}>
          <MobileAccount className="mt-2 rounded-2xl bg-white/5.5" onNavigate={close} />
        </View.Condition>

        <nav aria-label="Навігація" className="mt-2 grid grid-cols-2 gap-1.5">
          <PrimaryLinks
            className="flex min-h-13 items-center rounded-xl bg-white/5.5 px-4 py-1.5 text-lg leading-tight font-bold text-white transition-colors hover:bg-white/10 active:bg-white/10 last:odd:col-span-2"
            activeClassName="bg-lime-700 text-white! hover:bg-lime-600 active:bg-lime-600"
            onClick={close}
          />
        </nav>

        <div className="mt-2 flex min-h-12 items-center justify-between rounded-2xl bg-white/5.5 px-4 text-base text-white">
          <span className="text-zinc-300">Графік</span>
          <ScheduleInfo plain className="gap-3 [&_span]:text-base" version="short" />
        </div>

        <View.Condition if={!env.isLanding}>
          <MobileUpcomingGames isMenuOpen={headerState.mobileMenu.isOpen} onNavigate={headerState.mobileMenu.close} />
        </View.Condition>

        <View.Condition if={env.isMonobankJarEnabled}>
          <div className="mt-2 grid gap-3 rounded-2xl bg-white/5.5 p-3.5">
            <MonobankJarProgress layout="stacked" />
            <SupportProjectButton className="min-h-11 justify-center text-sm" onClick={close} />
          </div>
        </View.Condition>

        <div className="mt-5 shrink-0 grow pb-6">
          <nav className="paper rounded-xl border px-4 py-4 shadow-xl">
            <div className="grid grid-cols-2">
              <SecondaryLinks
                className="flex min-h-11 items-center rounded-[9px] px-2.5 text-base text-zinc-300 transition-colors hover:bg-white/8 hover:text-white active:bg-white/8"
                onClick={close}
              />
            </div>
          </nav>

          <Social className="mt-3.5 justify-center gap-2 [&>a]:grid [&>a]:size-11.5 [&>a]:place-items-center [&>a]:rounded-xl [&>a]:bg-white/5.5" />
        </div>
      </div>
    </div>
  );
});

/** Рядок шапки: ширина й відступи такі самі, як у вмісту сторінок (PAGE_GUTTER_CLASS_NAME, PAGE_WIDTH_CLASS_NAME). */
const ROW_CLASS_NAME = 'mx-auto w-full max-w-330 px-3 sm:px-4 lg:px-5 2xl:max-w-394';

export const Header: FC<HeaderProps> = observer(({ enableScrollVisibility = false }) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (!enableScrollVisibility) return;

    if (window.screenY > 0) {
      setIsScrolled(true);
    }

    window.addEventListener(
      'scroll',
      () => {
        setIsScrolled(window.scrollY > 0);
      },
      { passive: true },
    );

    return () => {
      window.removeEventListener('scroll', () => {});
    };
  }, [enableScrollVisibility]);

  return (
    <header
      className={cn(
        'w-full sticky top-0 z-30 mx-auto flex flex-col items-center justify-center transition-colors duration-300 bg-card',
        {
          fixed: enableScrollVisibility,
          'bg-transparent': !isScrolled && enableScrollVisibility,
          'bg-card/75 backdrop-blur-xs': isScrolled && enableScrollVisibility,
          'overflow-hidden': !headerState.mobileMenu.isOpen,
        },
      )}>
      <div className="w-full border-b border-white/5 bg-white/5 max-xl:hidden">
        <div className={cn(ROW_CLASS_NAME, 'grid h-8 grid-cols-[1fr_auto_1fr] items-center gap-4')}>
          <div className="flex items-center gap-8">
            <SecondaryLinks className="text-[11px] font-semibold whitespace-nowrap uppercase tracking-[0.14em] text-zinc-400 transition-colors hover:text-white" />
          </div>

          {env.isMonobankJarEnabled ? <MonobankJar /> : <div />}

          <div className="flex items-center justify-end gap-4">
            <View.Condition if={!env.isLanding}>
              <UpcomingGames />
              <span className="h-3 w-px bg-white/10" />
            </View.Condition>

            <ScheduleInfo plain version="short" />

            <span className="h-3 w-px bg-white/10" />

            <Social className="gap-3" iconClassName="size-4 shrink-0" />
          </div>
        </div>
      </div>

      <div className={cn(ROW_CLASS_NAME, 'flex h-16 items-center justify-between')}>
        <Link className="w-fit shrink-0" href={ROUTES.home}>
          <Image
            className="mr-4 hover:scale-110 transition-all duration-300"
            priority
            src={getSiteLogo()}
            width={64}
            height={64}
            alt="logo"
          />
        </Link>

        <div className="mr-auto flex items-center justify-between gap-3 max-xl:hidden">
          <PrimaryLinks
            className="rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
            activeClassName="bg-primary/90 text-white rounded-md"
          />
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <View.Condition if={!env.isLanding}>
            <div className="flex items-center gap-4 max-xl:hidden">
              <GuestLinks
                className="rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-200 transition-colors hover:bg-primary/90 hover:text-white"
                activeClassName="bg-primary/90 text-white rounded-md"
              />
            </div>
            {session.isAuthorized && session.user?.data && <NotificationsBell />}
            <AccountMenu className="max-xl:hidden" />
          </View.Condition>

          <button
            type="button"
            aria-label="Відкрити меню"
            className={cn(ICON_BUTTON_CLASS_NAME, '-mr-2 xl:hidden')}
            onClick={() => headerState.mobileMenu.open()}>
            <MenuIcon className="size-6" />
          </button>
        </div>
      </div>
    </header>
  );
});
