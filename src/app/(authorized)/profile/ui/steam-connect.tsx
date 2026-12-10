'use client';

import Image from 'next/image';
import { FC } from 'react';

import { usersApi } from '@/shared/sdk';
import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';

import { BUTTON_CLASS_NAME } from '@/shared/ui/design-system';

export const STEAM_WARNING = 'Без прив’язаного Steam Ви не зможете грати на сервері.';

export const SteamConnectButton: FC<{ className?: string }> = ({ className }) => (
  <Button
    type="button"
    className={cn(BUTTON_CLASS_NAME, className)}
    onClick={() => {
      window.location.href = usersApi.getSteamLoginUrl();
    }}>
    <Image src="/images/steam-logo.svg" width={20} height={20} alt="" />
    Підключити Steam
  </Button>
);

export const SteamProfileLink: FC<{ steamId: string }> = ({ steamId }) => (
  <a
    href={`https://steamcommunity.com/profiles/${steamId}`}
    target="_blank"
    rel="noopener noreferrer"
    className="text-zinc-200 underline-offset-4 hover:underline">
    {steamId}
  </a>
);
