'use client';

import dayjs from 'dayjs';
import { AlertTriangleIcon, BanIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC } from 'react';

import { User, UserStatus } from '@/shared/sdk/types';

import { formatDay } from '../model/stats-format';
import { UserProfileState } from '../state/user-profile.state';
import { TEXT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';
import { HistoryRow } from './user-history';

/**
 * Що діє зараз: блокування бачать усі, чинні попередження — лише ті, хто може їх видавати.
 * Стоїть угорі історії й зникає, коли нічого не діє.
 */
export const ProfileRestrictions: FC<{ model: UserProfileState; user: User }> = observer(({ model, user }) => {
  const { warnings, failed } = model.warnings;
  const canSeeWarnings = model.canModerateOtherUser;
  const isBanned = user.status === UserStatus.BANNED;
  const hasWarnings = canSeeWarnings && (failed || warnings.length > 0);

  if (!isBanned && !hasWarnings) return null;

  const until = user.bannedUntil ? `до ${dayjs(user.bannedUntil).format('DD.MM.YYYY HH:mm')}` : 'назавжди';

  return (
    <div className="mt-1 border-b border-white/10 pb-1.5">
      <h3 className="text-zinc-400">Діє зараз</h3>
      <ul>
        {isBanned && (
          <HistoryRow
            icon={BanIcon}
            iconClassName="text-red-400"
            title={`${model.isOwnProfile ? 'Вас заблоковано' : 'Заблоковано'} ${until}`}
            description={user.banReason}
            meta={user.isMuted && user.bannedUntil && 'Писати повідомлення й коментарі заборонено'}
          />
        )}
        {canSeeWarnings &&
          warnings.map(({ id, reason, createdAt, admin }) => (
            <HistoryRow
              key={id}
              icon={AlertTriangleIcon}
              iconClassName="text-amber-400"
              title="Попередження"
              description={<p className="line-clamp-4">{reason}</p>}
              meta={`${formatDay(createdAt)}${admin?.nickname ? `, видав ${admin.nickname}` : ''}`}
            />
          ))}
      </ul>

      {canSeeWarnings && failed && (
        <p className="py-1 text-zinc-300">
          Не вдалося завантажити попередження.{' '}
          <button type="button" className={TEXT_BUTTON_CLASS_NAME} onClick={() => void model.warnings.load(user.id)}>
            Спробувати ще раз
          </button>
        </p>
      )}
      {canSeeWarnings && !failed && warnings.length > 0 && (
        <button
          type="button"
          className={TEXT_BUTTON_CLASS_NAME}
          onClick={() => model.adminActions.punishmentHistoryState.visibility.open({ user })}>
          Зняти або переглянути всі покарання
        </button>
      )}
    </div>
  );
});
