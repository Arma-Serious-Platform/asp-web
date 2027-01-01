import Image from 'next/image';
import { FC, ReactNode } from 'react';

import { SocialKeys, socialsConfig } from '@/features/user/change-socials/data';
import { Specialization } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';

import {
  BLOCK_CLASS_NAME,
  HEADING_CLASS_NAME,
  ICON_BUTTON_CLASS_NAME,
  SOFT_BUTTON_CLASS_NAME,
} from '@/shared/ui/design-system';

/** Високе вікно: на низькому екрані прокручується, а не виходить за його межі. */
export const TALL_DIALOG_CLASS_NAME = 'max-h-[calc(100dvh-2rem)] overflow-y-auto';

export const PlayerAvatar: FC<{ src?: string | null; className?: string }> = ({ src, className }) => {
  const url = src || '/images/avatar.jpg';

  return (
    <Image
      src={url}
      alt=""
      width={48}
      height={48}
      unoptimized={url.startsWith('http:')}
      className={cn('size-12 shrink-0 rounded-lg object-cover', className)}
    />
  );
};

export const SpecializationList: FC<{
  specializations?: Specialization[] | null;
  className?: string;
  iconClassName?: string;
}> = ({ specializations, className, iconClassName = 'size-5' }) => {
  if (!specializations?.length) return null;

  return (
    <ul className={cn('flex flex-wrap gap-x-4 gap-y-1 text-zinc-300', className)}>
      {specializations.map(({ id, name, icon }) => (
        <li key={id} className="flex items-center gap-2">
          {icon?.url && (
            <Image
              src={icon.url}
              alt=""
              width={32}
              height={32}
              unoptimized={icon.url.startsWith('http:')}
              className={cn('shrink-0 object-contain', iconClassName)}
            />
          )}
          {name}
        </li>
      ))}
    </ul>
  );
};

export const hasSocials = (socials?: Partial<Record<SocialKeys, string | null>> | null) =>
  socialsConfig.some(({ key }) => Boolean(socials?.[key]));

export const SocialLinks: FC<{
  socials?: Partial<Record<SocialKeys, string | null>> | null;
  className?: string;
}> = ({ socials, className }) =>
  socialsConfig.map(({ key, label, icon }) => {
    const url = socials?.[key];
    if (!url) return null;

    return (
      <Button key={key} asChild variant="secondary" className={cn(ICON_BUTTON_CLASS_NAME, className)}>
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
          <Image src={icon} alt="" width={20} height={20} className="size-5" />
        </a>
      </Button>
    );
  });

/** Рядок списку: назва, пояснення під нею та дія праворуч. */
export const SettingsRow: FC<{ title: ReactNode; description?: ReactNode; children?: ReactNode }> = ({
  title,
  description,
  children,
}) => (
  <li className="flex items-center gap-4 border-b border-white/10 py-2.5 first:pt-0 last:border-0 last:pb-0 sm:py-1.5">
    <div className="min-w-0 flex-1">
      <div className="leading-snug font-semibold wrap-anywhere">{title}</div>
      {description && <div className="text-[15px] leading-snug wrap-anywhere text-zinc-400">{description}</div>}
    </div>
    {children}
  </li>
);

export const EmptyState: FC<{ title: string; description: string; children?: ReactNode }> = ({
  title,
  description,
  children,
}) => (
  <div className={cn(BLOCK_CLASS_NAME, 'mt-2.5 flex flex-col items-start sm:mt-3')}>
    <h2 className={HEADING_CLASS_NAME}>{title}</h2>
    <p className={cn('mt-1.5 max-w-2xl text-zinc-300 sm:text-lg', children && 'mb-4')}>{description}</p>
    {children}
  </div>
);
