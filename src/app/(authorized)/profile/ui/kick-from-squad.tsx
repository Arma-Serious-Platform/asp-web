'use client';

import { session } from '@/entities/session/session.state';
import { PlayerSubject } from '@/entities/user/ui/player-subject';
import { SquadModel } from '@/entities/squad/squad.model';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { FC } from 'react';
import { observer } from 'mobx-react-lite';
import { KickFromSquadState, kickFromSquadState } from '../state/kick-from-squad.state';
import { User } from '@/shared/sdk/types';

const KickFromSquadModal: FC<{
  model?: KickFromSquadState;
  onKickSuccess?: (user: User) => void;
}> = observer(({ model = kickFromSquadState, onKickSuccess }) => {
  const user = model.visibility.payload?.user;
  const tag = user?.squad?.tag ?? session.user?.data?.squad?.tag;

  const handleKick = () => {
    if (user) void model.kickUser(user.id, onKickSuccess);
  };

  return (
    <ConfirmDialog
      danger
      open={model.visibility.isOpen}
      onOpenChange={model.visibility.switch}
      title="Вилучити із загону?"
      confirmLabel="Вилучити"
      isLoading={model.loader.isLoading}
      onConfirm={handleKick}>
      {user && <PlayerSubject user={user}>{user.squadRole && SquadModel.roleLabels[user.squadRole]}</PlayerSubject>}
      <DialogLead>
        Гравець втратить тег{tag && <b className="text-white"> [{tag}]</b>}, роль і спеціалізації. Після цього можна
        приєднатися до іншого загону або отримати нове запрошення.
      </DialogLead>
    </ConfirmDialog>
  );
});

export { KickFromSquadModal };
