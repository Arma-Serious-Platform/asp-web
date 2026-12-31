import { LoaderIcon } from 'lucide-react';
import { FC } from 'react';

import { AuthCard } from './auth-card';

export const AuthLoading: FC<{ label: string }> = ({ label }) => (
  <AuthCard>
    <div role="status" className="grid justify-items-center gap-3.5 py-11 text-center text-[17px] text-zinc-300">
      <LoaderIcon aria-hidden className="size-8.5 animate-spin text-lime-400" />
      <p>{label}</p>
    </div>
  </AuthCard>
);
