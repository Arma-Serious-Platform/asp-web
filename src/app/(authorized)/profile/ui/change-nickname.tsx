'use client';

import { ChangeNicknameDto, User } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Input } from '@/shared/ui/atoms/input';
import { DialogNote } from '@/shared/ui/organisms/confirm-dialog';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/organisms/dialog';
import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { LoaderIcon } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { FC, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { nicknameSchema } from '@/shared/lib/nickname-schema';
import { ChangeNicknameState } from '../state/change-nickname.state';

const schema = z.object({
  nickname: nicknameSchema,
});

const ChangeNicknameModal: FC<{
  model: ChangeNicknameState;
  user: User | null;
  onSuccess?: () => void;
}> = observer(({ model, user, onSuccess }) => {
  const form = useForm<ChangeNicknameDto>({
    mode: 'onChange',
    resolver: zodResolver(schema),
    defaultValues: {
      nickname: user?.nickname ?? '',
    },
  });

  const { isDirty, isValid } = form.formState;
  const isLoading = model.loader.isLoading;

  useEffect(() => {
    if (model.modal.isOpen) {
      form.reset({ nickname: user?.nickname ?? '' });
    }
  }, [model.modal.isOpen, user?.nickname, form]);

  const onSubmit = async (data: ChangeNicknameDto) => {
    try {
      await model.changeNickname({ nickname: data.nickname.trim() });
      onSuccess?.();
    } catch (error) {
      if (
        isAxiosError(error) &&
        (error.response?.data?.message === 'User already exists' ||
          error.response?.data?.message === 'Nickname is already taken')
      ) {
        form.setError('nickname', { message: 'Такий позивний вже зайнятий' });
      }
    }
  };

  return (
    <Dialog open={model.modal.isOpen} onOpenChange={model.modal.switch}>
      <DialogContent aria-describedby={undefined} className="max-w-115">
        <DialogHeader>
          <DialogTitle>Змінити позивний</DialogTitle>
        </DialogHeader>
        <form className="grid gap-3" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-1.5">
            <Input
              {...form.register('nickname')}
              label="Позивний"
              autoFocus
              autoComplete="off"
              error={form.formState.errors.nickname?.message}
              disabled={isLoading}
            />
            <DialogNote>Щонайменше 2 літери. Можна цифри, пробіл і крапку.</DialogNote>
          </div>
          <DialogFooter>
            <Button type="button" variant="soft" onClick={() => model.modal.close()}>
              Скасувати
            </Button>
            <Button type="submit" disabled={!isDirty || !isValid || isLoading}>
              {isLoading && <LoaderIcon className="animate-spin" />}
              Зберегти
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
});

export { ChangeNicknameModal };
