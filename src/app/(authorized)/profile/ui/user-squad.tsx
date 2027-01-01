import { ROUTES } from '@/shared/config/routes';
import { Specialization, SquadRole, User } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import Image from 'next/image';
import Link from 'next/link';
import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { session } from '@/entities/session/session.state';
import { specializationsApi, squadsApi } from '@/shared/sdk';
import { InviteToSquadModal } from './invite-to-squad';
import { inviteToSquadState } from '../state/invite-to-squad.state';
import { SquadInviteList } from './accept-or-reject-invite';
import { acceptOrRejectInviteState } from '../state/accept-or-reject-invite.state';
import { Avatar } from '@/shared/ui/organisms/avatar';
import { UserNicknameText } from '@/entities/user/ui/user-text';
import { KickFromSquadModal } from './kick-from-squad';
import { kickFromSquadState } from '../state/kick-from-squad.state';
import { LeaveFromSquadModal } from './leave-from-squad';
import { leaveFromSquadState } from '../state/leave-from-squad.state';
import { ManageMemberFields } from './manage-member-fields';
import { UpdateMySquadForm } from './update-my-squad';
import { SquadJoinRequestsState } from '../state/join-requests.state';
import { SquadJoinRequestList } from './join-requests';
import { cn } from '@/shared/utils/cn';
import { SquadModel } from '@/entities/squad/squad.model';
import { PlayerSubject } from '@/entities/user/ui/player-subject';
import { SubmitButton } from '@/shared/ui/atoms/submit-button';
import toast from 'react-hot-toast';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/organisms/dialog';
import { DialogLead } from '@/shared/ui/organisms/confirm-dialog';
import { SpecializationBadges } from '@/entities/specialization/ui/specialization-badges';
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from '@/shared/ui/organisms/drawer';

import { EmptyState, hasSocials, PlayerAvatar, SocialLinks, SpecializationList } from './profile-elements';
import {
  BLOCK_CLASS_NAME,
  BUTTON_CLASS_NAME,
  getSideTheme,
  HEADING_CLASS_NAME,
  LIST_CLASS_NAME,
  PANEL_CLASS_NAME,
  SEGMENT_CLASS_NAME,
  SOFT_BUTTON_CLASS_NAME,
} from '@/shared/ui/design-system';

type SquadProfileSubtab = 'members' | 'settings' | 'requests';

const areStringArraysEqual = (first: string[], second: string[]) => {
  if (first.length !== second.length) return false;

  const secondSet = new Set(second);
  return first.every(value => secondSet.has(value));
};

export const UserSquad: FC<{
  user: User;
  onSquadChanged?: () => void | Promise<void>;
}> = observer(({ user, onSquadChanged }) => {
  const [subtab, setSubtab] = useState<SquadProfileSubtab>('members');
  const [changingRoleUserId, setChangingRoleUserId] = useState<string | null>(null);
  const [changingSpecializationsUserId, setChangingSpecializationsUserId] = useState<string | null>(null);
  const [draftSpecializationIdsByUserId, setDraftSpecializationIdsByUserId] = useState<Record<string, string[]>>({});
  const [specializations, setSpecializations] = useState<Specialization[]>([]);
  const [specializationsLoading, setSpecializationsLoading] = useState(false);
  const [managedMemberId, setManagedMemberId] = useState<string | null>(null);
  const [draftSquadRole, setDraftSquadRole] = useState<SquadRole | null>(null);
  const [leadershipTransferCandidate, setLeadershipTransferCandidate] = useState<User | null>(null);
  const [isTransferringLeadership, setIsTransferringLeadership] = useState(false);
  const joinRequestsModel = useMemo(() => new SquadJoinRequestsState(), []);

  const refreshSquadState = useCallback(async () => {
    await session.fetchMe();
    await onSquadChanged?.();
  }, [onSquadChanged]);

  const squad = user.squad;
  const theme = getSideTheme(squad?.side?.type);
  const squadModel = useMemo(() => (squad ? new SquadModel(squad) : null), [squad]);
  const managedMember = squad?.members?.find(member => member.id === managedMemberId) ?? null;
  const hasPendingInvites = (user.squadInvites ?? []).some(invite => invite.status === 'PENDING');
  const isLeader = user.id === squad?.leader?.id;
  const isSubleader = user.squadRole === SquadRole.SUBLEADER;
  const canManageSquadMembers = isLeader || isSubleader;
  const pendingJoinRequestsCount =
    squad?.joinRequests?.filter(request => request.status === 'PENDING').length ?? squad?._count.joinRequests ?? 0;
  const roleOptions = isLeader
    ? SquadModel.memberRoleOptions
    : SquadModel.memberRoleOptions.filter(option => option.value !== SquadRole.SUBLEADER);
  const managedMemberSavedSpecializationIds =
    managedMember?.specializations?.map(specialization => specialization.id) ?? [];
  const managedMemberSelectedSpecializationIds = managedMember
    ? (draftSpecializationIdsByUserId[managedMember.id] ?? managedMemberSavedSpecializationIds)
    : [];
  const managedMemberSelectedRole = draftSquadRole ?? managedMember?.squadRole ?? SquadRole.MEMBER;

  useEffect(() => {
    if (!canManageSquadMembers) {
      setSpecializations([]);
      return;
    }

    const loadSpecializations = async () => {
      try {
        setSpecializationsLoading(true);
        const { data } = await specializationsApi.findSpecializations();
        setSpecializations(data);
      } catch (error) {
        console.error(error);
        toast.error('Не вдалося завантажити спеціалізації');
      } finally {
        setSpecializationsLoading(false);
      }
    };

    void loadSpecializations();
  }, [canManageSquadMembers]);

  useEffect(() => {
    if (!managedMember) {
      setDraftSquadRole(null);
      return;
    }

    setDraftSquadRole(managedMember.squadRole ?? SquadRole.MEMBER);
    setDraftSpecializationIdsByUserId(current => ({
      ...current,
      [managedMember.id]: managedMember.specializations?.map(specialization => specialization.id) ?? [],
    }));
  }, [managedMember?.id]);

  const canChangeRoleForMember = useCallback(
    (member: User) => {
      if (!squad || !canManageSquadMembers) return false;
      if (member.id === user.id || member.id === squad.leader?.id) return false;
      if (isSubleader && member.squadRole === SquadRole.SUBLEADER) return false;

      return true;
    },
    [canManageSquadMembers, isSubleader, squad, user.id],
  );

  const canKickMember = useCallback(
    (member: User) => {
      if (!squad || !canManageSquadMembers) return false;
      if (member.id === user.id || member.id === squad.leader?.id) return false;
      if (isSubleader && member.squadRole === SquadRole.SUBLEADER) return false;

      return true;
    },
    [canManageSquadMembers, isSubleader, squad, user.id],
  );

  const handleChangeMemberRole = useCallback(
    async (member: User, role: SquadRole) => {
      try {
        setChangingRoleUserId(member.id);
        await squadsApi.updateSquadMemberRole({ userId: member.id, role });
        toast.success('Роль учасника оновлено');
        await refreshSquadState();
      } catch (error: any) {
        const errorMessage = error?.response?.data?.message || 'Не вдалося оновити роль учасника';
        toast.error(errorMessage);
      } finally {
        setChangingRoleUserId(null);
      }
    },
    [refreshSquadState],
  );

  const handleTransferLeadership = useCallback(async () => {
    if (!leadershipTransferCandidate) return;

    try {
      setIsTransferringLeadership(true);
      await squadsApi.transferSquadLeadership(leadershipTransferCandidate.id);
      toast.success('Лідерство передано');
      setLeadershipTransferCandidate(null);
      await refreshSquadState();
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || 'Не вдалося передати лідерство';
      toast.error(errorMessage);
    } finally {
      setIsTransferringLeadership(false);
    }
  }, [leadershipTransferCandidate, refreshSquadState]);

  const handleChangeMemberSpecializations = useCallback(
    async (member: User, specializationIds: string[]) => {
      try {
        setChangingSpecializationsUserId(member.id);
        await specializationsApi.setUserSpecializations({ userId: member.id, specializationIds });
        toast.success('Спеціалізації учасника оновлено');
        await refreshSquadState();
      } catch (error: any) {
        const errorMessage = error?.response?.data?.message || 'Не вдалося оновити спеціалізації учасника';
        toast.error(errorMessage);
      } finally {
        setDraftSpecializationIdsByUserId(current => {
          const { [member.id]: _removed, ...rest } = current;
          return rest;
        });
        setChangingSpecializationsUserId(null);
      }
    },
    [refreshSquadState],
  );

  const handleCloseManagedMemberDrawer = useCallback(() => {
    setManagedMemberId(null);
    setDraftSquadRole(null);
  }, []);

  const handleSaveManagedMember = useCallback(async () => {
    if (!managedMember) return;

    const savedRole = managedMember.squadRole ?? SquadRole.MEMBER;
    const selectedRole = draftSquadRole ?? savedRole;

    if (canChangeRoleForMember(managedMember) && selectedRole !== savedRole) {
      await handleChangeMemberRole(managedMember, selectedRole);
    }

    if (!areStringArraysEqual(managedMemberSavedSpecializationIds, managedMemberSelectedSpecializationIds)) {
      await handleChangeMemberSpecializations(managedMember, managedMemberSelectedSpecializationIds);
    }

    handleCloseManagedMemberDrawer();
  }, [
    canChangeRoleForMember,
    draftSquadRole,
    handleChangeMemberRole,
    handleChangeMemberSpecializations,
    handleCloseManagedMemberDrawer,
    managedMember,
    managedMemberSavedSpecializationIds,
    managedMemberSelectedSpecializationIds,
  ]);

  const hasManagedMemberChanges =
    Boolean(managedMember) &&
    ((managedMember &&
      canChangeRoleForMember(managedMember) &&
      managedMemberSelectedRole !== (managedMember.squadRole ?? SquadRole.MEMBER)) ||
      !areStringArraysEqual(managedMemberSavedSpecializationIds, managedMemberSelectedSpecializationIds));
  const isSavingManagedMember =
    Boolean(managedMember) &&
    (changingRoleUserId === managedMember?.id || changingSpecializationsUserId === managedMember?.id);

  if (!squad)
    return (
      <>
        {hasPendingInvites && (
          <SquadInviteList
            invitations={user.squadInvites || []}
            model={acceptOrRejectInviteState}
            onAccept={refreshSquadState}
            onReject={refreshSquadState}
          />
        )}
        <EmptyState
          title="Ви поки без загону"
          description="Якщо бажаєте приєднатися до загону, оберіть загін зі списку та подайте заявку.">
          <Button asChild className={BUTTON_CLASS_NAME}>
            <Link href={ROUTES.squads}>Загони проєкту</Link>
          </Button>
        </EmptyState>
      </>
    );

  return (
    <div className={PANEL_CLASS_NAME}>
      <Dialog
        open={Boolean(leadershipTransferCandidate)}
        onOpenChange={open => !open && setLeadershipTransferCandidate(null)}>
        <DialogContent aria-describedby={undefined} className="max-w-115">
          <DialogHeader>
            <DialogTitle>Передати лідерство?</DialogTitle>
          </DialogHeader>

          {leadershipTransferCandidate && (
            <PlayerSubject user={leadershipTransferCandidate}>
              {SquadModel.roleLabels[leadershipTransferCandidate.squadRole ?? SquadRole.MEMBER]}
            </PlayerSubject>
          )}
          <DialogLead>
            <b className="font-semibold text-white">{leadershipTransferCandidate?.nickname}</b> стане лідером загону{' '}
            <b className="font-semibold text-white">[{squad.tag}]</b>, а ви втратите права лідера.
          </DialogLead>

          <DialogFooter>
            <Button variant="soft" onClick={() => setLeadershipTransferCandidate(null)}>
              Скасувати
            </Button>
            <SubmitButton isLoading={isTransferringLeadership} onClick={() => void handleTransferLeadership()}>
              Передати лідерство
            </SubmitButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <section className={cn(BLOCK_CLASS_NAME, 'flex flex-wrap items-center gap-x-3.5 gap-y-2.5 sm:gap-x-5')}>
        <Image
          src={squad.logo?.url || '/images/logo.webp'}
          alt=""
          width={72}
          height={72}
          className="size-13 object-contain"
          unoptimized={!squad.logo?.url?.startsWith('https')}
        />
        <div className="min-w-0 flex-1">
          <h2 className={cn(HEADING_CLASS_NAME, 'wrap-anywhere')}>
            {squad.tag && squad.tag !== squad.name && <span className={theme.text}>[{squad.tag}] </span>}
            {squad.name}
          </h2>
          <p className="text-zinc-400">
            {squad.activeCount ?? 0} активних із {squad.members?.length ?? 0}
            <span className={cn('ml-4', squad.recruiting && 'text-lime-300')}>
              {squad.recruiting ? 'Набір відкрито' : 'Набір закрито'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2 max-lg:w-full sm:gap-2.5">
          {canManageSquadMembers && (
            <>
              <Button
                className={cn(BUTTON_CLASS_NAME, 'max-sm:flex-auto')}
                onClick={() => {
                  inviteToSquadState.visibility.open({ squad });
                }}>
                Запросити
              </Button>
              <InviteToSquadModal
                model={inviteToSquadState}
                onInviteSuccess={() => {
                  void refreshSquadState();
                }}
              />
            </>
          )}
          <Button asChild variant="secondary" className={cn(SOFT_BUTTON_CLASS_NAME, 'max-sm:flex-auto')}>
            <Link href={ROUTES.squadById(squad.id)}>Сторінка загону</Link>
          </Button>
          <Button
            variant="secondary"
            className={cn(SOFT_BUTTON_CLASS_NAME, 'max-sm:flex-auto')}
            onClick={() => {
              leaveFromSquadState.visibility.open({
                squad,
                isLeader: user.id === squad.leader?.id,
              });
            }}>
            Покинути
          </Button>
          {hasSocials(squad) && (
            <div className="flex flex-wrap gap-2.5">
              <SocialLinks socials={squad} />
            </div>
          )}
        </div>
      </section>

      <KickFromSquadModal
        model={kickFromSquadState}
        onKickSuccess={() => {
          void refreshSquadState();
        }}
      />

      <LeaveFromSquadModal model={leaveFromSquadState} onLeaveSuccess={refreshSquadState} />

      <Drawer open={Boolean(managedMember)} onOpenChange={open => !open && handleCloseManagedMemberDrawer()}>
        <DrawerContent aria-describedby={undefined} className="max-w-160">
          <DrawerHeader>
            <DrawerTitle>Керування учасником</DrawerTitle>
          </DrawerHeader>

          {managedMember && (
            <ManageMemberFields
              member={managedMember}
              title={<UserNicknameText user={managedMember} tag={squad.tag} sideType={squad.side?.type} link />}
              sideType={squad.side?.type}
              roleOptions={canChangeRoleForMember(managedMember) ? roleOptions : undefined}
              role={managedMemberSelectedRole}
              onRoleChange={setDraftSquadRole}
              specializations={specializations}
              isLoadingSpecializations={specializationsLoading}
              specializationIds={managedMemberSelectedSpecializationIds}
              onSpecializationsChange={ids =>
                setDraftSpecializationIdsByUserId(current => ({ ...current, [managedMember.id]: ids }))
              }
              disabled={isSavingManagedMember}
              onTransferLeadership={
                isLeader && managedMember.squadRole === SquadRole.SUBLEADER && managedMember.id !== user.id
                  ? () => {
                      handleCloseManagedMemberDrawer();
                      setLeadershipTransferCandidate(managedMember);
                    }
                  : undefined
              }
              onKick={
                canKickMember(managedMember)
                  ? () => {
                      handleCloseManagedMemberDrawer();
                      kickFromSquadState.visibility.open({ user: managedMember });
                    }
                  : undefined
              }>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span>
                  {managedMember.id === squad.leader?.id
                    ? 'Лідер'
                    : SquadModel.roleLabels[managedMember.squadRole ?? SquadRole.MEMBER]}
                  {managedMember.id === user.id && ' (ви)'}
                </span>
                <SpecializationBadges specializations={managedMember.specializations} compact />
              </div>
            </ManageMemberFields>
          )}

          <DrawerFooter>
            <Button type="button" variant="soft" onClick={handleCloseManagedMemberDrawer}>
              Скасувати
            </Button>
            <SubmitButton
              isLoading={isSavingManagedMember}
              disabled={!hasManagedMemberChanges}
              onClick={() => void handleSaveManagedMember()}>
              Зберегти
            </SubmitButton>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {canManageSquadMembers && (
        <div className="flex gap-1 max-sm:justify-between">
          {[
            { id: 'members' as const, label: 'Склад' },
            { id: 'requests' as const, label: 'Заявки' },
            { id: 'settings' as const, label: 'Налаштування загону' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={subtab === tab.id}
              className={cn(
                SEGMENT_CLASS_NAME,
                'h-11 px-2.5 text-[length:min(1rem,4.2vw)] sm:px-3.5',
                subtab === tab.id && cn('text-white', theme.active),
              )}
              onClick={() => setSubtab(tab.id)}>
              {tab.label}
              {tab.id === 'requests' && pendingJoinRequestsCount > 0 && (
                <span className={cn('ml-1.5', theme.text)}>{pendingJoinRequestsCount}</span>
              )}
            </button>
          ))}
        </div>
      )}

      {(!canManageSquadMembers || subtab === 'members') &&
        (Array.isArray(squad.members) && squad.members.length > 0 ? (
          <ul className={cn(LIST_CLASS_NAME, 'grid gap-x-12 lg:grid-cols-2')}>
            {[
              ...squad.members.filter(member => member.id === squad.leader?.id),
              ...(squadModel?.membersSortedByRole ?? []).filter(member => member.id !== squad.leader?.id),
            ].map(member => (
              <li
                key={member.id}
                className="flex min-w-0 items-center gap-3 border-b border-white/10 py-2 last:border-0 sm:gap-3.5 sm:py-1.5 lg:[&:nth-last-child(2):nth-child(odd)]:border-0">
                <PlayerAvatar src={member.avatar?.url} className="sm:size-10" />
                <div className="min-w-0 flex-1">
                  <p className="leading-snug font-semibold wrap-anywhere">
                    <UserNicknameText user={member} tag={squad.tag} sideType={squad.side?.type} />
                    {member.id === user.id && <span className="ml-2 font-normal text-lime-300">ви</span>}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[15px]">
                    <span className="text-zinc-400">
                      {member.id === squad.leader?.id
                        ? 'Лідер'
                        : SquadModel.roleLabels[member.squadRole ?? SquadRole.MEMBER]}
                    </span>
                    <SpecializationList specializations={member.specializations} />
                  </div>
                </div>

                {canManageSquadMembers && (
                  <Button
                    variant="secondary"
                    className={SOFT_BUTTON_CLASS_NAME}
                    aria-label={`Керувати: ${member.nickname}`}
                    onClick={() => setManagedMemberId(member.id)}>
                    Керувати
                  </Button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className={cn(BLOCK_CLASS_NAME, 'text-zinc-400')}>Інформація про учасників загону недоступна.</p>
        ))}

      {canManageSquadMembers && subtab === 'settings' && (
        <UpdateMySquadForm squad={squad} onUpdated={refreshSquadState} />
      )}

      {canManageSquadMembers && subtab === 'requests' && (
        <SquadJoinRequestList model={joinRequestsModel} onChanged={refreshSquadState} />
      )}
    </div>
  );
});
