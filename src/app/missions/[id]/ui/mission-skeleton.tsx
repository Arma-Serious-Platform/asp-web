import { FC } from 'react';

/** Заглушка в обрисах сторінки: шапка, опис і дві сторони. */
export const MissionSkeleton: FC = () => (
  <div
    role="status"
    aria-label="Завантаження місії"
    className="[&_i]:block [&_i]:animate-pulse [&_i]:rounded-2xl [&_i]:bg-white/8">
    <i className="mt-3.5 h-108 rounded-[1.375rem]! md:h-80 xl:h-65" />
    <i className="mt-3 h-28" />
    <i className="mt-7 h-14 w-60" />
    <div className="mt-3 grid gap-3 lg:grid-cols-2">
      <i className="h-130" />
      <i className="h-130 max-lg:hidden" />
    </div>
  </div>
);
