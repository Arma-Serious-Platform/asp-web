'use client';

import { PlayerPicker } from '@/entities/user/ui/player-picker';
import { PlayerSubject } from '@/entities/user/ui/player-subject';
import { Segment } from '@/shared/ui/atoms/segment';
import { getSideTheme } from '@/shared/ui/design-system';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { FC, useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { InviteToSquadState, inviteToSquadState } from '../state/invite-to-squad.state';
import { SquadModel } from '@/entities/squad/squad.model';
import { SquadRole } from '@/shared/sdk/api-model';
import type { SquadInvitation, User } from '@/shared/sdk/types';
import { cn } from '@/shared/utils/cn';
import { TALL_DIALOG_CLASS_NAME } from './profile-elements';

const InviteToSquadModal: FC<{
  model?: InviteToSquadState;
  /** Гравець, якого запрошують. Без нього його обирають у списку. */
  user?: User;
  onInviteSuccess?: (invitation: SquadInvitation) => void;
}> = observer(({ model = inviteToSquadState, user, onInviteSuccess }) => {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<'MEMBER' | 'RECRUIT'>(SquadRole.MEMBER);

  const userId = user?.id ?? selectedUserId;

  useEffect(() => {
    if (model.visibility.isOpen) {
      if (!user) model.init();
    } else {
      setSelectedUserId(null);
      setSelectedRole(SquadRole.MEMBER);
      model.reset();
    }
  }, [model.visibility.isOpen]);

  const handleInvite = () => {
    if (!userId || !model.visibility.payload?.squad) {
      return;
    }

    model.inviteToSquad(
      {
        userId,
        squadRole: selectedRole,
      },
      onInviteSuccess,
    );
  };

  const squad = model.visibility.payload?.squad;
  const { data, preloader } = model.users.pagination;
  const users = data.map(item => item.data as User);
  const selectedUser = user ?? users.find(({ id }) => id === selectedUserId);
  const theme = getSideTheme(squad?.side?.type);

  return (
    <FormDialog
      open={model.visibility.isOpen}
      onOpenChange={model.visibility.switch}
      className={cn(TALL_DIALOG_CLASS_NAME, !user && 'max-w-130')}
      title="Запросити до загону"
      submitLabel={
        user ? 'Надіслати запрошення' : selectedUser ? `Запросити ${selectedUser.nickname}` : 'Оберіть гравця'
      }
      disabled={!userId}
      isLoading={model.loader.isLoading}
      onSubmit={handleInvite}>
      {user ? (
        <PlayerSubject user={user} />
      ) : (
        <PlayerPicker
          users={users}
          value={selectedUserId}
          onChange={setSelectedUserId}
          label="Гравці без загону"
          isLoading={preloader.isLoading}
          disabled={model.loader.isLoading}
        />
      )}
      <Segment
        label="Ким приєднається"
        value={selectedRole}
        onChange={value => setSelectedRole(value as 'MEMBER' | 'RECRUIT')}
        options={SquadModel.inviteRoleOptions.map(({ value, label }) => ({
          value,
          activeClassName: theme.active,
          label: (
            <span className="block py-0.5">
              {label}
              {squad?.tag && (
                <span className="block text-[0.9375rem] font-normal">
                  Тег {value === SquadRole.RECRUIT ? `[~${squad.tag}~]` : `[${squad.tag}]`}
                </span>
              )}
            </span>
          ),
        }))}
      />
    </FormDialog>
  );
});

export { InviteToSquadModal };
