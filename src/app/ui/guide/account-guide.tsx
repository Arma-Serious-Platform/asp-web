'use client';

import { CheckIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import Link from 'next/link';
import { FC, PropsWithChildren } from 'react';

import { session } from '@/entities/session/session.state';
import { ROUTES } from '@/shared/config/routes';
import { Button } from '@/shared/ui/atoms/button';

import { GuideStep, GuideWarning } from './guide-step';

const Done: FC<PropsWithChildren> = ({ children }) => (
  <p className="flex min-h-10 items-center justify-center gap-2 font-semibold text-lime-400">
    <CheckIcon aria-hidden className="size-4.5" />
    {children}
  </p>
);

/** Реєстрація на сайті та підключення Steam ID. Виконані кроки позначено. */
export const AccountGuide: FC = observer(() => {
  const isSteamConnected = Boolean(session.user?.data?.steamId);

  return (
    <ol>
      <GuideStep
        number={1}
        title="Зареєструйтеся на сайті VTG"
        action={
          session.isAuthorized ? (
            <Done>Ви зареєстровані</Done>
          ) : (
            <Button asChild size="md">
              <Link href={ROUTES.auth.signup}>Зареєструватися</Link>
            </Button>
          )
        }>
        <GuideWarning>Нікнейм у грі має збігатися з нікнеймом у профілі сайту.</GuideWarning>
      </GuideStep>
      <GuideStep
        number={2}
        title="Підключіть Steam ID"
        action={
          session.isAuthorized && (
            <>
              {isSteamConnected && <Done>Steam підключено</Done>}
              <Button asChild variant={isSteamConnected ? 'soft' : 'default'} size="md">
                <Link href={`${ROUTES.user.profile}?tab=profile`}>Перейти до профілю</Link>
              </Button>
            </>
          )
        }>
        <p>
          Відкрийте свій профіль і натисніть <b>«Підключити Steam»</b>. Авторизуйтеся через Steam, щоб прив’язати
          Steam&nbsp;ID до облікового запису.
        </p>
      </GuideStep>
    </ol>
  );
});
