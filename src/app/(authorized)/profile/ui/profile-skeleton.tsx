import { FC } from 'react';

export const ProfileSkeleton: FC = () => (
  <div role="status" aria-label="Завантаження профілю" className="[&_i]:block [&_i]:animate-pulse [&_i]:bg-white/10">
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3.5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-6">
      <i className="aspect-square w-full rounded-2xl" />
      <div className="flex w-full flex-col gap-3 sm:justify-center">
        <i className="h-9 w-full max-w-sm rounded-xl sm:h-10" />
        <i className="h-6 w-40 rounded-lg" />
        <i className="h-10 w-48 rounded-lg max-sm:hidden" />
      </div>
    </div>
    <div className="mt-14 grid gap-2.5 md:grid-cols-2">
      <i className="h-44 rounded-2xl" />
      <i className="h-64 rounded-2xl" />
    </div>
  </div>
);
