import { FC, useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { observer } from 'mobx-react-lite';

import { session } from '@/entities/session/session.state';
import { PlayerSubject } from '@/entities/user/ui/player-subject';
import { User, UserStatus } from '@/shared/sdk/types';
import { Optional } from '@/shared/ui/atoms/field';
import { SwitchRow } from '@/shared/ui/atoms/switch';
import { Textarea } from '@/shared/ui/atoms/textarea';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { banUnbanUserState, BanUnbanUserState } from '../state/ban-unban-user.state';
import { BanUntilPicker, getBanUntilDate } from './ban-until-picker';

const DEFAULT_BAN_HOUR = '23';

const getDateError = (bannedUntil: Date | null) => {
  if (!bannedUntil) return 'Оберіть дату';
  if (!dayjs(bannedUntil).isAfter(dayjs())) return 'Час має бути в майбутньому';
};

const BanUnbanUserModal: FC<{
  model?: BanUnbanUserState;
  onBanSuccess?: (user: User) => void;
  onUnbanSuccess?: (user: User) => void;
}> = observer(({ model = banUnbanUserState, onBanSuccess, onUnbanSuccess }) => {
  const [banDate, setBanDate] = useState<Date | undefined>();
  const [banHour, setBanHour] = useState(DEFAULT_BAN_HOUR);
  const [reason, setReason] = useState('');
  const [isPermanent, setIsPermanent] = useState(false);
  const [mute, setMute] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { isOpen, payload } = model.visibility;
  const user = payload?.user;
  const isBanAction = user?.status !== UserStatus.BANNED;

  const trimmedReason = reason.trim();
  const bannedUntil = getBanUntilDate(banDate, banHour);
  const dateError = isPermanent ? undefined : getDateError(bannedUntil);
  const reasonError = trimmedReason ? undefined : 'Вкажіть причину';

  useEffect(() => {
    if (isOpen) return;

    setBanDate(undefined);
    setBanHour(DEFAULT_BAN_HOUR);
    setReason('');
    setIsPermanent(false);
    setMute(false);
    setIsSubmitted(false);
  }, [isOpen]);

  const submit = () => {
    if (!user) return;

    if (!isBanAction) {
      model.unbanUser(user.id, trimmedReason, onUnbanSuccess);
      return;
    }

    setIsSubmitted(true);
    if (dateError || reasonError) return;

    if (isPermanent) {
      model.permanentlyBanUser(user.id, trimmedReason, onBanSuccess);
      return;
    }

    if (bannedUntil) model.banUser({ userId: user.id, bannedUntil, reason: trimmedReason, mute }, onBanSuccess);
  };

  return (
    <FormDialog
      open={isOpen}
      onOpenChange={model.visibility.switch}
      className={isBanAction ? 'max-w-130' : undefined}
      title={isBanAction ? 'Заблокувати гравця' : 'Розблокувати гравця?'}
      submitLabel={isBanAction ? 'Заблокувати' : 'Розблокувати'}
      danger={isBanAction}
      isLoading={model.loader.isLoading}
      onSubmit={submit}>
      {user && <PlayerSubject user={user} />}

      {isBanAction && session.canPermanentlyBanUsers && (
        <SwitchRow
          title="Перманентне блокування"
          hint="Без дати завершення"
          checked={isPermanent}
          onChange={checked => {
            setIsPermanent(checked);
            setMute(false);
          }}
        />
      )}
      {isBanAction && !isPermanent && (
        <>
          <BanUntilPicker
            date={banDate}
            hour={banHour}
            error={isSubmitted ? dateError : undefined}
            onDateChange={setBanDate}
            onHourChange={setBanHour}
          />
          <SwitchRow
            title="Заборонити писати"
            hint="Повідомлення в чаті та коментарі"
            checked={mute}
            onChange={setMute}
          />
        </>
      )}

      <Textarea
        label={
          isBanAction ? (
            'Причина'
          ) : (
            <>
              Коментар
              <Optional />
            </>
          )
        }
        value={reason}
        error={isBanAction && isSubmitted ? reasonError : undefined}
        placeholder={isBanAction ? 'Наприклад: порушення правила 6.26' : undefined}
        onChange={event => setReason(event.target.value)}
      />
    </FormDialog>
  );
});

export { BanUnbanUserModal };
