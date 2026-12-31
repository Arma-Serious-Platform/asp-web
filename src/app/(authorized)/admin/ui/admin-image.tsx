import { FC } from 'react';
import Image from 'next/image';
import { LucideIcon } from 'lucide-react';

import { cn } from '@/shared/utils/cn';

type AdminImageProps = {
  url?: string | null;
  /** Що показати, коли зображення немає. */
  icon: LucideIcon;
  /** Широка обкладинка замість квадратного значка. */
  isCover?: boolean;
};

/** Зображення запису. Назва стоїть поруч, тож опис йому не потрібен. */
export const AdminImage: FC<AdminImageProps> = ({ url, icon: Icon, isCover }) => {
  const className = cn('shrink-0', isCover ? 'h-11 w-18 rounded-lg object-cover' : 'size-10 object-contain');

  if (!url) {
    return (
      <span aria-hidden className={cn(className, 'grid place-items-center rounded-[9px] bg-black/35 text-zinc-400')}>
        <Icon className="size-4.5" />
      </span>
    );
  }

  return (
    <Image
      src={url}
      alt=""
      width={isCover ? 72 : 40}
      height={isCover ? 44 : 40}
      className={className}
      unoptimized={!url.startsWith('https')}
    />
  );
};
