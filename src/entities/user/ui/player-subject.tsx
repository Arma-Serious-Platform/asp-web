import { FC, PropsWithChildren } from 'react';

import { UserNicknameText } from '@/entities/user/ui/user-text';
import type { User } from '@/shared/sdk/types';
import { Subject } from '@/shared/ui/moleculas/subject';

/** Гравець, якого стосується вікно. Якщо рядок під іменем не задано, показує загін. */
export const PlayerSubject: FC<PropsWithChildren<{ user: User; className?: string }>> = ({
  user,
  className,
  children,
}) => (
  <Subject
    className={className}
    image={user.avatar?.url || '/images/avatar.jpg'}
    title={<UserNicknameText user={user} link={false} className="whitespace-normal" />}>
    {children ?? user.squad?.name ?? 'Без загону'}
  </Subject>
);
