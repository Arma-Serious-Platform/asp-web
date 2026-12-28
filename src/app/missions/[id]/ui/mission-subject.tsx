import { FC, PropsWithChildren } from 'react';

import { Mission } from '@/shared/sdk/types';
import { Subject } from '@/shared/ui/moleculas/subject';
import { cn } from '@/shared/utils/cn';

/** Місія, якої стосується вікно. */
export const MissionSubject: FC<PropsWithChildren<{ mission: Mission }>> = ({ mission, children }) => (
  <Subject
    image={mission.image?.url || '/images/logo.webp'}
    title={mission.name}
    imageClassName={cn('h-14 w-28 rounded-[10px]', !mission.image?.url && 'object-contain p-1.5')}>
    {children}
  </Subject>
);
