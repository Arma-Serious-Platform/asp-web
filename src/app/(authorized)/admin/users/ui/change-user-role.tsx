'use client';

import { FC, useEffect, useMemo, useState } from 'react';
import { observer } from 'mobx-react-lite';

import { session } from '@/entities/session/session.state';
import { PlayerSubject } from '@/entities/user/ui/player-subject';
import { UserModel } from '@/entities/user/user.model';
import { UserRole } from '@/shared/sdk/types';
import { CheckboxRow } from '@/shared/ui/atoms/checkbox';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { changeUserRoleState, ChangeUserRoleState } from '../state/change-user-role.state';

const BASE_ASSIGNABLE_ROLES: UserRole[] = [
  UserRole.SERVER_ADMIN,
  UserRole.TECH_ADMIN,
  UserRole.MISSION_REVIEWER,
  UserRole.UVK,
  UserRole.GAME_ADMIN,
  UserRole.MINI_ADMIN,
  UserRole.USER,
];

const sortedRoles = (roles: UserRole[]) => [...roles].sort();

const sameRoles = (a: UserRole[], b: UserRole[]) => {
  const left = sortedRoles(a);
  const right = sortedRoles(b);
  return left.length === right.length && left.every((role, index) => role === right[index]);
};

type RoleOption = {
  value: UserRole;
  label: string;
  editable: boolean;
};

const getRoleOptions = (actorRoles: UserRole[] | undefined, currentRoles: UserRole[]): RoleOption[] => {
  if (UserModel.hasAnyRole(actorRoles, [UserRole.OWNER])) {
    return [UserRole.OWNER, ...BASE_ASSIGNABLE_ROLES].map(role => ({
      value: role,
      label: UserModel.roleLabels[role],
      editable: true,
    }));
  }

  if (UserModel.hasAnyRole(actorRoles, [UserRole.SERVER_ADMIN])) {
    return BASE_ASSIGNABLE_ROLES.filter(role => role !== UserRole.SERVER_ADMIN && role !== UserRole.OWNER).map(
      role => ({
        value: role,
        label: UserModel.roleLabels[role],
        editable: true,
      }),
    );
  }

  if (UserModel.hasAnyRole(actorRoles, [UserRole.UVK])) {
    const lockedRoles = currentRoles.filter(role => role !== UserRole.MISSION_REVIEWER);
    const options: RoleOption[] = lockedRoles.map(role => ({
      value: role,
      label: UserModel.roleLabels[role],
      editable: false,
    }));

    options.push({
      value: UserRole.MISSION_REVIEWER,
      label: UserModel.roleLabels[UserRole.MISSION_REVIEWER],
      editable: true,
    });

    return options;
  }

  return [];
};

const ChangeUserRoleModal: FC<{
  model?: ChangeUserRoleState;
  onSuccess?: (userId: string, roles: UserRole[]) => void;
}> = observer(({ model = changeUserRoleState, onSuccess }) => {
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([]);

  const user = model.visibility?.payload?.user;
  const open = model.visibility.isOpen;
  const actorRoles = session.user?.data?.roles;

  const roleOptions = useMemo(() => getRoleOptions(actorRoles, user?.roles ?? []), [actorRoles, user?.roles]);

  useEffect(() => {
    if (open && user) {
      setSelectedRoles(user.roles?.length ? [...user.roles] : [UserRole.USER]);
    }
  }, [open, user]);

  const handleOpenChange = (next: boolean) => {
    if (!next) setSelectedRoles([]);
    model.visibility.switch(next);
  };

  const isUvkOnly =
    UserModel.hasAnyRole(actorRoles, [UserRole.UVK]) &&
    !UserModel.hasAnyRole(actorRoles, [UserRole.OWNER, UserRole.SERVER_ADMIN]);

  const toggleRole = (role: UserRole) => {
    setSelectedRoles(current => {
      if (current.includes(role)) {
        const next = current.filter(item => item !== role);
        return next.length ? next : [UserRole.USER];
      }

      // UVK only toggles MISSION_REVIEWER — keep every other role (including USER).
      if (isUvkOnly || role === UserRole.MISSION_REVIEWER) {
        return [...current, role];
      }

      return [...current.filter(item => item !== UserRole.USER || role === UserRole.USER), role];
    });
  };

  const handleConfirm = () => {
    if (!user || !selectedRoles.length) return;

    // UVK must submit original roles with only MISSION_REVIEWER added/removed.
    const rolesToSubmit = isUvkOnly
      ? [
          ...(user.roles ?? []).filter(role => role !== UserRole.MISSION_REVIEWER),
          ...(selectedRoles.includes(UserRole.MISSION_REVIEWER) ? [UserRole.MISSION_REVIEWER] : []),
        ]
      : selectedRoles;

    if (!rolesToSubmit.length) return;
    if (sameRoles(rolesToSubmit, user.roles ?? [])) return;
    model.changeRole(user.id, rolesToSubmit, (userId, roles) => {
      onSuccess?.(userId, roles);
    });
  };

  if (!user) return null;

  const unchanged = sameRoles(selectedRoles, user.roles ?? []);

  return (
    <FormDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Змінити ролі"
      submitLabel="Зберегти"
      isLoading={model.loader.isLoading}
      disabled={unchanged}
      onSubmit={handleConfirm}>
      <PlayerSubject user={user} />
      <div role="group" aria-label="Ролі" className="grid gap-0.5">
        {roleOptions.map(option => (
          <CheckboxRow
            key={option.value}
            checked={selectedRoles.includes(option.value)}
            disabled={!option.editable}
            hint={option.editable ? undefined : '(змінити не можна)'}
            onChange={() => toggleRole(option.value)}>
            {option.label}
          </CheckboxRow>
        ))}
      </div>
    </FormDialog>
  );
});

export { ChangeUserRoleModal };
