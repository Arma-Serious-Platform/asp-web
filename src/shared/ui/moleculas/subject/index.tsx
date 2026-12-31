import { FC, PropsWithChildren, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

/** Кого або чого стосується вікно: зображення, назва і рядок під нею. */
export const Subject: FC<
  PropsWithChildren<{
    image: string;
    title: ReactNode;
    className?: string;
    imageClassName?: string;
  }>
> = ({ image, title, className, imageClassName, children }) => (
  <div className={cn('flex min-w-0 items-center gap-3.5', className)}>
    <img
      src={image}
      alt=""
      className={cn('size-18 shrink-0 rounded-[14px] bg-black/35 object-cover', imageClassName)}
    />
    <div className="min-w-0 leading-snug">
      <strong className="block text-[1.375rem] leading-tight font-bold wrap-anywhere">{title}</strong>
      {children && <div className="mt-1 text-base text-zinc-300 wrap-anywhere">{children}</div>}
    </div>
  </div>
);
