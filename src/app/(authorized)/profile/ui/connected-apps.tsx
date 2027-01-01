'use client';

import dayjs from 'dayjs';
import { LoaderIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC, useEffect } from 'react';
import toast from 'react-hot-toast';

import { SSO_SCOPES, sortScopes } from '@/entities/sso/scopes';
import { AppTile } from '@/entities/sso/ui/app-tile';
import type { ConnectedApp } from '@/shared/sdk/sso/sso.api';
import { Button } from '@/shared/ui/atoms/button';
import { cn } from '@/shared/utils/cn';
import { connectedAppsState, ConnectedAppsState } from '../state/connected-apps.state';
import { SOFT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';

const formatDate = (value: string) => dayjs(value).format('DD.MM.YYYY HH:mm');

const ConnectedAppItem: FC<{
  app: ConnectedApp;
  isRevoking: boolean;
  onRevoke: (app: ConnectedApp) => void;
}> = ({ app, isRevoking, onRevoke }) => {
  const meta = [app.domain, `останній вхід ${formatDate(app.lastUsedAt)}`, `дозволено ${formatDate(app.grantedAt)}`]
    .filter(Boolean)
    .join(', ');

  return (
    <li className="flex flex-wrap items-center gap-4 border-b border-white/10 py-3 sm:py-2 first:pt-0 last:border-0 last:pb-0">
      <AppTile name={app.name} vtg={app.firstParty} size="md" />

      <div className="min-w-0 flex-[999_1_200px]">
        <p className="leading-snug font-semibold wrap-anywhere">
          {app.name}
          <span className={cn('ml-2 font-normal', app.firstParty ? 'text-lime-300' : 'text-zinc-400')}>
            {app.firstParty ? 'Офіційний' : 'Сторонній'}
          </span>
        </p>
        <p className="text-[15px] leading-snug wrap-anywhere text-zinc-400">{meta}</p>
        {app.scopes.length > 0 && (
          <p className="text-[15px] leading-snug text-zinc-400">
            Має доступ:{' '}
            {sortScopes(app.scopes)
              .map(scope => SSO_SCOPES[scope].short)
              .join(', ')}
          </p>
        )}
      </div>

      <Button
        type="button"
        variant="secondary"
        className={SOFT_BUTTON_CLASS_NAME}
        disabled={isRevoking}
        aria-label={`Відкликати доступ: ${app.name}`}
        onClick={() => onRevoke(app)}>
        {isRevoking ? <LoaderIcon className="size-4 animate-spin" /> : 'Відкликати'}
      </Button>
    </li>
  );
};

/** Apps the user signed in to through VTG. */
const ConnectedApps: FC<{
  model?: ConnectedAppsState;
}> = observer(({ model = connectedAppsState }) => {
  useEffect(() => {
    void model.load();
  }, [model]);

  const handleRevoke = async (app: ConnectedApp) => {
    try {
      await model.revoke(app.clientId);
      toast.success(`Доступ для ${app.name} відкликано`);
    } catch {
      toast.error('Не вдалося відкликати доступ');
    }
  };

  if (model.loader.isLoading) {
    return (
      <div className="flex items-center gap-2 py-2 text-sm text-zinc-400">
        <LoaderIcon className="size-4 animate-spin" />
        Завантаження додатків...
      </div>
    );
  }

  if (model.apps.length === 0) {
    return <p className="text-sm text-zinc-400">Ви ще не входили в жоден додаток через VTG</p>;
  }

  return (
    <ul>
      {model.apps.map(app => (
        <ConnectedAppItem
          key={app.clientId}
          app={app}
          isRevoking={model.revokingClientId === app.clientId}
          onRevoke={handleRevoke}
        />
      ))}
    </ul>
  );
});

export { ConnectedApps };
