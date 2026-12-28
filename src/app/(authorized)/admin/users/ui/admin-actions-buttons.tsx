'use client';

import { ReactNode, FC } from 'react';
import {
  BanIcon,
  HandHeartIcon,
  PencilIcon,
  ScrollTextIcon,
  ShieldIcon,
  TriangleAlertIcon,
  TrophyIcon,
} from 'lucide-react';
import { observer } from 'mobx-react-lite';

import { User } from '@/shared/sdk/types';
import { Button, ButtonProps } from '@/shared/ui/atoms/button';
import { MenuItem, MenuSeparator, RowMenu } from '@/shared/ui/moleculas/menu';
import { cn } from '@/shared/utils/cn';
import { getUserAdminActionsAvailability, hasAnyUserAdminAction } from '../lib/admin-actions.lib';
import { UserAdminActionsState } from '../state/admin-actions.state';

type UserAdminAction = {
  label: string;
  icon: ReactNode;
  danger?: boolean;
  open: () => void;
};

/** Дії, доступні тому, хто дивиться, щодо цього гравця. */
const getUserAdminActions = (user: User, model: UserAdminActionsState): UserAdminAction[] => {
  const availability = getUserAdminActionsAvailability(user);
  if (!hasAnyUserAdminAction(availability)) return [];

  const actions: (UserAdminAction | false)[] = [
    availability.changeRoles && {
      label: 'Змінити ролі',
      icon: <ShieldIcon />,
      open: () => model.changeUserRoleState.visibility.open({ user }),
    },
    availability.changeNickname && {
      label: 'Змінити позивний',
      icon: <PencilIcon />,
      open: () => model.adminChangeNicknameState.visibility.open({ user }),
    },
    availability.manageAchievements && {
      label: 'Нагороди',
      icon: <TrophyIcon />,
      open: () => model.manageUserAchievementsState.visibility.open({ user }),
    },
    availability.issueWarning && {
      label: 'Видати попередження',
      icon: <TriangleAlertIcon />,
      open: () => model.issueUserWarningState.visibility.open({ user }),
    },
    availability.punishmentHistory && {
      label: 'Історія покарань',
      icon: <ScrollTextIcon />,
      open: () => model.punishmentHistoryState.visibility.open({ user }),
    },
    availability.ban && {
      label: 'Заблокувати',
      icon: <BanIcon />,
      danger: true,
      open: () => model.banUnbanUserState.visibility.open({ user }),
    },
    availability.unban && {
      label: 'Розблокувати',
      icon: <HandHeartIcon />,
      open: () => model.banUnbanUserState.visibility.open({ user }),
    },
  ];

  return actions.filter(action => action !== false);
};

const UserAdminActionsButtons: FC<{
  user: User;
  model: UserAdminActionsState;
  size?: ButtonProps['size'];
  variant?: ButtonProps['variant'];
  buttonClassName?: string;
  className?: string;
}> = observer(({ user, model, className, size = 'sm', variant = 'secondary', buttonClassName }) => {
  const actions = getUserAdminActions(user, model);
  if (!actions.length) return null;

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      {actions.map(action => (
        <Button
          key={action.label}
          size={size}
          className={cn('w-full', action.danger && 'text-red-300', buttonClassName)}
          align="left"
          variant={variant}
          onClick={action.open}>
          {action.icon}
          {action.label}
        </Button>
      ))}
    </div>
  );
});

/** Ті самі дії в меню рядка таблиці. */
const UserAdminActionsMenu: FC<{ user: User; model: UserAdminActionsState }> = observer(({ user, model }) => {
  const actions = getUserAdminActions(user, model);
  if (!actions.length) return null;

  const safe = actions.filter(action => !action.danger);
  const dangerous = actions.filter(action => action.danger);

  const renderItem = (action: UserAdminAction) => (
    <MenuItem key={action.label} icon={action.icon} danger={action.danger} onSelect={action.open}>
      {action.label}
    </MenuItem>
  );

  return (
    <RowMenu title={`Дії: ${user.nickname}`}>
      {safe.map(renderItem)}
      {safe.length > 0 && dangerous.length > 0 && <MenuSeparator />}
      {dangerous.map(renderItem)}
    </RowMenu>
  );
});

export { UserAdminActionsButtons, UserAdminActionsMenu };
