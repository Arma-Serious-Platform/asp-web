'use client';

import { BellIcon, ChevronDownIcon, LayoutGridIcon, LockIcon, MonitorIcon, Share2Icon, UserIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC, PropsWithChildren, useEffect, useRef, useState } from 'react';

import { SocialsForm } from '@/features/user/change-socials';
import { User } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { RevealableBlurredText } from '@/shared/ui/moleculas/revealable-blurred-text';
import { cn } from '@/shared/utils/cn';

import { ProfileTab } from '../model/profile-tab';
import { UserProfileState } from '../state/user-profile.state';
import ChangePassword from './change-password';
import { ConnectedApps } from './connected-apps';
import { DisconnectSteamModal } from './disconnect-steam';
import { ManageSessions } from './manage-sessions';
import { ManageTwoFactor } from './manage-two-factor';
import { NotificationPreferences } from './notification-preferences';
import { SettingsRow } from './profile-elements';
import { BLOCK_CLASS_NAME, getSideTheme, PANEL_CLASS_NAME, SOFT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';
import { STEAM_WARNING, SteamConnectButton, SteamProfileLink } from './steam-connect';

const COLUMN_CLASS_NAME = 'flex min-w-0 flex-col gap-2.5 sm:gap-3';

type SectionId = 'account' | 'socials' | 'sessions' | ProfileTab.NOTIFICATIONS | ProfileTab.SECURITY | ProfileTab.APPS;

/** На телефоні розділ згортається, на ширших екранах завжди відкритий. */
const Section: FC<
  PropsWithChildren<{
    id: SectionId;
    title: string;
    description?: string;
    icon: FC<{ className?: string }>;
    iconClassName: string;
    openIds: SectionId[];
    onToggle: (id: SectionId) => void;
  }>
> = ({ id, title, description, icon: Icon, iconClassName, openIds, onToggle, children }) => {
  const isOpen = openIds.includes(id);

  return (
    <section
      id={`settings-${id}`}
      className={cn(BLOCK_CLASS_NAME, 'scroll-mt-28 max-md:py-0', isOpen && 'max-md:pb-3.5')}>
      <h2 className="text-xl leading-tight font-bold tracking-tight md:text-2xl">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={`settings-${id}-content`}
          className="flex min-h-13 w-full cursor-pointer items-center gap-3 rounded-md text-left outline-none focus-visible:ring-2 focus-visible:ring-lime-500 md:hidden"
          onClick={() => onToggle(id)}>
          <Icon className={cn('size-6 shrink-0', iconClassName)} />
          {title}
          <ChevronDownIcon className={cn('ml-auto size-5 shrink-0 transition-transform', isOpen && 'rotate-180')} />
        </button>
        <span className="flex items-center gap-2.5 max-md:hidden">
          <Icon className={cn('size-6 shrink-0', iconClassName)} />
          {title}
        </span>
      </h2>
      <div id={`settings-${id}-content`} className={cn('min-w-0', !isOpen && 'max-md:hidden')}>
        {description && <p className="mb-2 leading-snug text-zinc-400 md:mt-1.5 md:mb-0">{description}</p>}
        <div className="md:mt-3">{children}</div>
      </div>
    </section>
  );
};

export const ProfileSettings: FC<{
  model: UserProfileState;
  user: User;
  /** Частина налаштувань, на яку вело посилання. */
  section?: ProfileTab;
  onSteamDisconnected: () => void;
}> = observer(({ model, user, section, onSteamDisconnected }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [openIds, setOpenIds] = useState<SectionId[]>(() => [(section as SectionId | undefined) ?? 'account']);
  const sectionProps = {
    iconClassName: getSideTheme(user.squad?.side?.type).text,
    openIds,
    onToggle: (id: SectionId) =>
      setOpenIds(current => (current.includes(id) ? current.filter(openId => openId !== id) : [...current, id])),
  };

  useEffect(() => {
    // Посилання зі сповіщення може змінити розділ, коли налаштування вже відкриті.
    if (section) setOpenIds(current => [...new Set([...current, section as SectionId])]);
  }, [section]);

  useEffect(() => {
    const root = rootRef.current;
    const target = section && document.getElementById(`settings-${section}`);
    if (!root || !target) return;

    // Списки вище завантажуються окремо й зсувають сторінку, тому якийсь час тримаємо потрібну частину на місці.
    const scroll = () => target.scrollIntoView({ behavior: 'instant' });
    const observer = new ResizeObserver(scroll);
    const stop = () => {
      observer.disconnect();
      clearTimeout(timer);
      events.forEach(name => window.removeEventListener(name, stop));
    };
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    const timer = setTimeout(stop, 3000);

    events.forEach(name => window.addEventListener(name, stop, { passive: true }));
    observer.observe(root);

    return stop;
  }, [section]);

  return (
    <div ref={rootRef} className={cn(PANEL_CLASS_NAME, 'md:grid-cols-2 md:items-start')}>
      <DisconnectSteamModal model={model.steamDisconnect} onSuccess={onSteamDisconnected} />

      <div className={COLUMN_CLASS_NAME}>
        <Section {...sectionProps} id="account" title="Акаунт" icon={UserIcon}>
          <ul>
            <SettingsRow title="Позивний" description={user.nickname}>
              <Button
                variant="secondary"
                className={SOFT_BUTTON_CLASS_NAME}
                aria-label="Змінити позивний"
                onClick={() => model.nickname.modal.open()}>
                Змінити
              </Button>
            </SettingsRow>
            <SettingsRow title="Аватар">
              <Button
                variant="secondary"
                className={SOFT_BUTTON_CLASS_NAME}
                aria-label="Змінити аватар"
                onClick={() => model.avatar.modal.open()}>
                Змінити
              </Button>
            </SettingsRow>
            {user.steamId ? (
              <SettingsRow title="Steam ID" description={<SteamProfileLink steamId={user.steamId} />}>
                <Button
                  variant="secondary"
                  className={SOFT_BUTTON_CLASS_NAME}
                  aria-label="Відв’язати Steam"
                  onClick={() => model.steamDisconnect.modal.open()}>
                  Відв’язати
                </Button>
              </SettingsRow>
            ) : (
              <SettingsRow title="Steam ID" description={<span className="text-amber-300">{STEAM_WARNING}</span>}>
                <SteamConnectButton />
              </SettingsRow>
            )}
            <SettingsRow
              title="Електронна пошта"
              description={
                user.email ? (
                  <RevealableBlurredText toggleAriaLabel="Показати або приховати електронну пошту">
                    {user.email}
                  </RevealableBlurredText>
                ) : (
                  '—'
                )
              }
            />
          </ul>
        </Section>

        <Section
          {...sectionProps}
          id="socials"
          icon={Share2Icon}
          title="Соціальні мережі"
          description="Їх бачать усі у вашому профілі. Вказуйте лише назву профілю, без посилання.">
          <SocialsForm socials={user} isLoading={model.socialsLoader.isLoading} onChange={model.updateUser} />
        </Section>

        <Section {...sectionProps} id={ProfileTab.NOTIFICATIONS} title="Сповіщення" icon={BellIcon}>
          <NotificationPreferences />
        </Section>
      </div>

      <div className={COLUMN_CLASS_NAME}>
        <Section {...sectionProps} id={ProfileTab.SECURITY} title="Безпека" icon={LockIcon}>
          <ul>
            <ChangePassword user={user} />
            <ManageTwoFactor
              onStatusChange={enabled => {
                if (model.user) {
                  model.user.twoFactorEnabled = enabled;
                }
              }}
            />
          </ul>
        </Section>

        <Section
          {...sectionProps}
          id="sessions"
          icon={MonitorIcon}
          title="Активні сесії"
          description="Завершіть інші входи. Поточну сесію завершити не можна.">
          <ManageSessions />
        </Section>

        <Section
          {...sectionProps}
          id={ProfileTab.APPS}
          icon={LayoutGridIcon}
          title="Підключені додатки"
          description="Сайти, у які ви входили через VTG. Після відкликання додаток одразу втрачає доступ, а наступний вхід знову попросить дозволу.">
          <ConnectedApps />
        </Section>
      </div>
    </div>
  );
});
