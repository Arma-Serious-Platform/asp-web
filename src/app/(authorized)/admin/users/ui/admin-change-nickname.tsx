import { FC, useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';

import { PlayerSubject } from '@/entities/user/ui/player-subject';
import { getNicknameValidationError } from '@/shared/lib/nickname-schema';
import { User } from '@/shared/sdk/types';
import { Input } from '@/shared/ui/atoms/input';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { adminChangeNicknameState, AdminChangeNicknameState } from '../state/admin-change-nickname.state';

const AdminChangeNicknameModal: FC<{
  model?: AdminChangeNicknameState;
  onSuccess?: (user: User) => void;
}> = observer(({ model = adminChangeNicknameState, onSuccess }) => {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState<string>();
  const { isOpen, payload } = model.visibility;
  const user = payload?.user;

  useEffect(() => {
    if (!isOpen) return;

    setNickname(user?.nickname ?? '');
    setError(undefined);
  }, [isOpen, user?.nickname]);

  const submit = () => {
    const trimmedNickname = nickname.trim();
    const nicknameError = getNicknameValidationError(trimmedNickname);

    if (nicknameError) {
      setError(nicknameError);
      return;
    }

    model.changeNickname(trimmedNickname, onSuccess);
  };

  return (
    <FormDialog
      open={isOpen}
      onOpenChange={model.visibility.switch}
      title="Змінити позивний"
      submitLabel="Зберегти"
      isLoading={model.loader.isLoading}
      disabled={nickname.trim() === user?.nickname}
      onSubmit={submit}>
      {user && <PlayerSubject user={user} />}
      <Input
        autoFocus
        autoComplete="off"
        label="Новий позивний"
        value={nickname}
        error={error}
        disabled={model.loader.isLoading}
        onChange={event => {
          setNickname(event.target.value);
          setError(undefined);
        }}
      />
    </FormDialog>
  );
});

export { AdminChangeNicknameModal };
