'use client';

import { SquadModel } from '@/entities/squad/squad.model';
import { PlayerPicker } from '@/entities/user/ui/player-picker';
import { session } from '@/entities/session/session.state';
import { Button } from '@/shared/ui/atoms/button';
import { ConfirmDialog, DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/organisms/dialog';
import { Subject } from '@/shared/ui/moleculas/subject';
import { FC, useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { inviteToSquadState } from '../state/invite-to-squad.state';
import { LeaveFromSquadState, leaveFromSquadState } from '../state/leave-from-squad.state';

const LeaveFromSquadModal: FC<{
  model?: LeaveFromSquadState;
  onLeaveSuccess?: () => void;
}> = observer(({ model = leaveFromSquadState, onLeaveSuccess }) => {
  const [selectedLeaderId, setSelectedLeaderId] = useState<string | null>(null);

  const { isOpen, payload } = model.visibility;
  const squad = payload?.squad;
  const isLeader = payload?.isLeader || false;

  // Лідерство передають іншому учаснику, не собі.
  const availableMembers = (squad?.members || []).filter(member => member.id !== squad?.leader?.id);
  const isAlone = isLeader && availableMembers.length === 0;

  useEffect(() => {
    if (!isOpen) {
      setSelectedLeaderId(null);
    }
  }, [isOpen]);

  if (isAlone) {
    return (
      <Dialog open={isOpen} onOpenChange={model.visibility.switch}>
        <DialogContent aria-describedby={undefined} className="max-w-115">
          <DialogHeader>
            <DialogTitle>Поки не можна вийти</DialogTitle>
          </DialogHeader>
          <Subject image={squad?.logo?.url || '/images/avatar.jpg'} title={squad?.name} imageClassName="object-contain">
            Ви лідер
          </Subject>
          <DialogLead>Крім вас, у загоні нікого немає. Запросіть гравця, якому зможете передати лідерство.</DialogLead>
          <DialogFooter>
            <Button variant="soft" onClick={() => model.visibility.close()}>
              Закрити
            </Button>
            <Button
              onClick={() => {
                model.visibility.close();
                if (squad) inviteToSquadState.visibility.open({ squad });
              }}>
              Запросити гравця
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  if (isLeader) {
    return (
      <ConfirmDialog
        danger
        open={isOpen}
        onOpenChange={model.visibility.switch}
        title="Передати загін і вийти"
        confirmLabel={selectedLeaderId ? 'Передати й вийти' : 'Оберіть лідера'}
        className="max-w-130"
        isLoading={model.loader.isLoading}
        disabled={!selectedLeaderId}
        onConfirm={() => void model.leaveSquad(selectedLeaderId || undefined, onLeaveSuccess)}>
        <DialogLead>
          Оберіть, хто стане лідером <b className="text-white">[{squad?.tag}]</b>. Щоб повернутися, вам знадобиться нова
          заявка або запрошення.
        </DialogLead>
        <PlayerPicker
          users={availableMembers}
          value={selectedLeaderId}
          onChange={setSelectedLeaderId}
          label="Новий лідер"
          searchPlaceholder="Позивний учасника"
          getNote={member => SquadModel.roleLabels[member.squadRole]}
          disabled={model.loader.isLoading}
        />
      </ConfirmDialog>
    );
  }

  const role = session.user?.data?.squadRole;

  return (
    <ConfirmDialog
      danger
      open={isOpen}
      onOpenChange={model.visibility.switch}
      title="Покинути загін?"
      confirmLabel="Покинути загін"
      isLoading={model.loader.isLoading}
      onConfirm={() => void model.leaveSquad(undefined, onLeaveSuccess)}>
      <Subject image={squad?.logo?.url || '/images/avatar.jpg'} title={squad?.name} imageClassName="object-contain">
        {role && `Ваша роль: ${SquadModel.roleLabels[role].toLowerCase()}`}
      </Subject>
      <DialogLead>Ви одразу втратите тег загону та доступ до його розділу.</DialogLead>
      <DialogLead>Щоб повернутися, знадобиться нова заявка або запрошення.</DialogLead>
    </ConfirmDialog>
  );
});

export { LeaveFromSquadModal };
