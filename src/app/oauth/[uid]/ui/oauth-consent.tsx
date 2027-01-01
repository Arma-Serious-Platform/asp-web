'use client';

import dayjs from 'dayjs';
import {
  CircleUserIcon,
  FingerprintIcon,
  GamepadIcon,
  HistoryIcon,
  LoaderIcon,
  MailIcon,
  ShieldIcon,
  UsersIcon,
} from 'lucide-react';
import { observer } from 'mobx-react-lite';
import Image from 'next/image';
import { FC } from 'react';

import { AuthSplitCard, AuthSplitContent } from '@/app/auth/ui/auth-card';
import { AUTH_BUTTON_CLASS_NAME, AUTH_LINK_CLASS_NAME, AuthActions } from '@/app/auth/ui/auth-controls';
import { NoticeBox } from '@/app/auth/ui/auth-notice';
import { SSO_SCOPES, sortScopes } from '@/entities/sso/scopes';
import type { SsoInteraction, SsoScope } from '@/shared/sdk/sso/sso.api';
import { Button } from '@/shared/ui/atoms/button';
import { EYEBROW_CLASS_NAME } from '@/shared/ui/design-system';
import { cn } from '@/shared/utils/cn';

import { OauthState } from '../state/oauth.state';
import { OauthAppPanel } from './oauth-shell';

const SCOPE_ICONS: Record<SsoScope, typeof ShieldIcon> = {
  profile: CircleUserIcon,
  email: MailIcon,
  roles: ShieldIcon,
  squad: UsersIcon,
  game: GamepadIcon,
  offline_access: HistoryIcon,
};

const initials = (nickname: string) =>
  nickname
    .replace(/[^\p{L}\p{N}]/gu, '')
    .slice(0, 2)
    .toUpperCase() || '?';

const AccountRow: FC<{ user: NonNullable<SsoInteraction['user']>; onSwitch: () => void; disabled: boolean }> = ({
  user,
  onSwitch,
  disabled,
}) => (
  <div className="mt-4 grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-black/28 px-3 py-2.5">
    {user.avatarUrl ? (
      <Image src={user.avatarUrl} alt="" width={44} height={44} className="size-11 rounded-full object-cover" />
    ) : (
      <div aria-hidden className="grid size-11 place-items-center rounded-full bg-lime-800 font-bold">
        {initials(user.nickname)}
      </div>
    )}
    <div className="min-w-0">
      <p className="text-sm leading-[1.3] text-zinc-400">Ваш акаунт</p>
      <p className="truncate text-[17px] leading-tight font-bold">{user.nickname}</p>
      <p className="truncate text-[14.5px] leading-[1.3] text-zinc-300">{user.email}</p>
    </div>
    <button
      type="button"
      aria-label="Змінити акаунт"
      disabled={disabled}
      onClick={onSwitch}
      className={cn(AUTH_LINK_CLASS_NAME, 'min-h-11 px-1.5')}>
      Змінити
    </button>
  </div>
);

const ScopeRow: FC<{ icon: typeof ShieldIcon; title: string; hint?: string }> = ({ icon: Icon, title, hint }) => (
  <li className="grid min-h-9.5 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 py-1.25 text-[16.5px] leading-[1.3]">
    <Icon aria-hidden className="size-5 text-lime-400" />
    <span>
      {title}
      {hint && <span className="text-zinc-400"> — {hint}</span>}
    </span>
  </li>
);

/** Screens 3 and 4: a third-party app asks for access. */
export const OauthConsent: FC<{ model: OauthState; interaction: SsoInteraction }> = observer(
  ({ model, interaction }) => {
    const { client, user } = interaction;
    const scopes = sortScopes(interaction.scopes);

    return (
      <AuthSplitCard>
        <OauthAppPanel
          client={client}
          title={`${client.name} запитує доступ до вашого акаунта VTG`}
          text={
            <>
              {client.domain && <>{client.domain} · </>}
              {client.firstParty ? 'додаток VTG' : 'сторонній додаток'}
            </>
          }>
          {user && <AccountRow user={user} disabled={model.isSubmitting} onSwitch={model.switchAccount} />}
        </OauthAppPanel>

        <AuthSplitContent>
          {user?.accountState === 'temporarily_banned' && (
            <NoticeBox
              isWarning
              role="status"
              className="mb-4"
              title={`Ви тимчасово заблоковані до ${dayjs(user.bannedUntil).format('DD.MM.YYYY, HH:mm')}`}
              text={`Доступ до ігрового сервера закрито. ${client.name} побачить статус блокування і може обмежити частину функцій. Після завершення бану доступ відновиться автоматично.`}
            />
          )}

          <h2 className={EYEBROW_CLASS_NAME}>Додаток отримає</h2>
          <ul className="mt-2.5 grid gap-0.5">
            {/* Even with no other scope, the app learns which VTG account this is. */}
            {scopes.length === 0 && <ScopeRow icon={FingerprintIcon} title="Ідентифікатор вашого акаунта VTG" />}
            {scopes.map(scope => (
              <ScopeRow
                key={scope}
                icon={SCOPE_ICONS[scope]}
                title={SSO_SCOPES[scope].title}
                hint={SSO_SCOPES[scope].hint}
              />
            ))}
          </ul>

          <p className="mt-3 text-[15px] leading-[1.4] wrap-anywhere text-zinc-300">
            {client.name} не отримає ваш пароль і не зможе нічого змінювати на VTG від вашого імені.
            {!client.firstParty && client.domain && <> Переконайтеся, що довіряєте {client.domain}.</>}
          </p>

          <AuthActions>
            <Button
              size="md"
              variant="soft"
              className={AUTH_BUTTON_CLASS_NAME}
              disabled={model.isSubmitting}
              onClick={() => void model.abort()}>
              Скасувати
            </Button>
            <Button
              size="md"
              className={AUTH_BUTTON_CLASS_NAME}
              disabled={model.isSubmitting}
              onClick={() => void model.confirm()}>
              {model.isSubmitting ? <LoaderIcon aria-label="Зачекайте" className="size-5 animate-spin" /> : 'Дозволити'}
            </Button>
          </AuthActions>

          <p className="mt-3 text-[15px] leading-[1.4] text-zinc-300">
            Відкликати доступ можна будь-коли: Профіль → Підключені додатки
          </p>
        </AuthSplitContent>
      </AuthSplitCard>
    );
  },
);
