'use client';

import dayjs from 'dayjs';
import { LoaderIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC, useEffect } from 'react';
import toast from 'react-hot-toast';

import { UserSession } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { manageSessionsState, ManageSessionsState } from '../state/manage-sessions.state';
import { SettingsRow } from './profile-elements';
import { SOFT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';

const formatDate = (value?: string | null) => (value ? dayjs(value).format('DD.MM.YYYY HH:mm') : '—');

const BROWSERS: [RegExp, string][] = [
  [/Edg(e|A|iOS)?\//, 'Edge'],
  [/OPR\/|Opera/, 'Opera'],
  [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'],
  [/Safari\//, 'Safari'],
];

const SYSTEMS: [RegExp, string][] = [
  [/iPhone/, 'iPhone'],
  [/iPad/, 'iPad'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/Mac OS X|Macintosh/, 'macOS'],
  [/Linux/, 'Linux'],
];

/** `Chrome, Windows` замість повного рядка браузера. */
const shortenUserAgent = (userAgent: string) => {
  const names = [BROWSERS, SYSTEMS].map(list => list.find(([pattern]) => pattern.test(userAgent))?.[1]);
  return names.every(Boolean) ? names.join(', ') : userAgent;
};

const getSessionLabel = (session: UserSession) => {
  const device = session.device?.trim();
  if (device) return shortenUserAgent(device);

  const userAgent = session.userAgent?.trim();
  if (userAgent) return shortenUserAgent(userAgent);

  return 'Невідомий пристрій';
};

const UserSessionItem: FC<{
  session: UserSession;
  isRevoking: boolean;
  onRevoke: (sessionId: string) => void;
}> = ({ session, isRevoking, onRevoke }) => {
  const isCurrent = Boolean(session.isCurrent);
  const meta = [session.ip && `IP ${session.ip}`, `Активність ${formatDate(session.lastActiveAt ?? session.createdAt)}`]
    .filter(Boolean)
    .join(', ');

  return (
    <SettingsRow
      title={
        <>
          {getSessionLabel(session)}
          {isCurrent && <span className="ml-2 font-normal text-lime-300">Поточна</span>}
        </>
      }
      description={meta}>
      {!isCurrent && (
        <Button
          type="button"
          variant="secondary"
          className={SOFT_BUTTON_CLASS_NAME}
          disabled={isRevoking}
          aria-label={`Завершити сесію: ${getSessionLabel(session)}`}
          onClick={() => onRevoke(session.id)}>
          {isRevoking ? <LoaderIcon className="size-4 animate-spin" /> : 'Завершити'}
        </Button>
      )}
    </SettingsRow>
  );
};

const ManageSessions: FC<{
  model?: ManageSessionsState;
}> = observer(({ model = manageSessionsState }) => {
  useEffect(() => {
    void model.load();
  }, [model]);

  const handleRevoke = async (sessionId: string) => {
    try {
      await model.revoke(sessionId);
      toast.success('Сесію завершено');
    } catch {
      toast.error('Не вдалося завершити сесію');
    }
  };

  if (model.loader.isLoading) {
    return (
      <div className="flex items-center gap-2 py-2 text-sm text-zinc-400">
        <LoaderIcon className="size-4 animate-spin" />
        Завантаження сесій...
      </div>
    );
  }

  if (model.sessions.length === 0) {
    return <p className="text-sm text-zinc-400">Активних сесій не знайдено</p>;
  }

  return (
    <ul className="max-h-96 overflow-y-auto">
      {model.sessions.map(session => (
        <UserSessionItem
          key={session.id}
          session={session}
          isRevoking={model.revokingSessionId === session.id}
          onRevoke={handleRevoke}
        />
      ))}
    </ul>
  );
});

export { ManageSessions };
