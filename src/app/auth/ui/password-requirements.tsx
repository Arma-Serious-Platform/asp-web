import { CheckIcon } from 'lucide-react';
import { FC } from 'react';

import { PASSWORD_REQUIREMENTS } from '@/shared/lib/password-schema';
import { cn } from '@/shared/utils/cn';

/** Вимоги до пароля: виконані позначаються, поки людина вводить. */
export const PasswordRequirements: FC<{ password: string }> = ({ password }) => (
  <ul aria-label="Вимоги до пароля" className="flex flex-wrap gap-x-3.5 gap-y-1.25 text-[14.5px] leading-[1.3]">
    {PASSWORD_REQUIREMENTS.map(({ label, isMet }) => {
      const isDone = isMet(password);

      return (
        <li key={label} className={cn('flex items-center gap-1.5', isDone ? 'text-lime-300' : 'text-zinc-300')}>
          <span aria-hidden className="grid size-3.5 place-items-center">
            {isDone ? (
              <CheckIcon className="size-3.5" strokeWidth={3} />
            ) : (
              <span className="size-2 rounded-full bg-white/28" />
            )}
          </span>
          {label}
          {isDone && <span className="sr-only">, виконано</span>}
        </li>
      );
    })}
  </ul>
);
