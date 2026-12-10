import { ChangePasswordDto, User } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { Input } from '@/shared/ui/atoms/input';
import { zodResolver } from '@hookform/resolvers/zod';
import { FC, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { passwordSchema } from '@/shared/lib/password-schema';
import { changePasswordState, ChangePasswordState } from '../state/change-password.state';
import { LoaderIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/ui/organisms/dialog';
import { SettingsRow } from './profile-elements';
import { SOFT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';

const schema = z.object({
  oldPassword: z.string().min(1, "Старий пароль є обов'язковим"),
  newPassword: passwordSchema,
});

const ChangePassword: FC<{
  user: User | null;
  model?: ChangePasswordState;
}> = ({ user, model = changePasswordState }) => {
  const [isOpen, setIsOpen] = useState(false);
  const form = useForm<ChangePasswordDto>({
    mode: 'onChange',
    resolver: zodResolver(schema),
    defaultValues: {
      oldPassword: '',
      newPassword: '',
    },
  });

  const { isDirty, isValid, isSubmitting } = form.formState;

  const onSubmit = async (data: ChangePasswordDto) => {
    try {
      await model.changePassword(data);
      toast.success('Пароль змінено');
      setIsOpen(false);
      form.reset();
    } catch (error) {
      console.error(error);
      if (error?.response?.data?.message === 'Invalid old password') {
        form.setError('oldPassword', {
          message: 'Старий пароль невірний',
        });
      } else {
        toast.error('Не вдалося змінити пароль');
      }
    }
  };

  if (!user) return null;

  return (
    <SettingsRow title="Пароль">
      <Dialog
        open={isOpen}
        onOpenChange={open => {
          setIsOpen(open);
          if (!open) form.reset();
        }}>
        <DialogTrigger asChild>
          <Button variant="secondary" className={SOFT_BUTTON_CLASS_NAME} aria-label="Змінити пароль">
            Змінити
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Змінити пароль</DialogTitle>
          </DialogHeader>
          <form className="flex w-full flex-col gap-5 pt-2" onSubmit={form.handleSubmit(onSubmit)}>
            <Input
              {...form.register('oldPassword')}
              label="Старий пароль"
              type="password"
              autoComplete="current-password"
              error={form.formState.errors.oldPassword?.message}
              disabled={isSubmitting}
            />
            <Input
              {...form.register('newPassword')}
              label="Новий пароль"
              type="password"
              autoComplete="new-password"
              error={form.formState.errors.newPassword?.message}
              disabled={isSubmitting}
            />
            <p className="text-sm text-zinc-400">
              Щонайменше 8 символів: велика й мала латинські літери, цифра та спеціальний символ.
            </p>
            <Button type="submit" disabled={!isDirty || !isValid || isSubmitting}>
              {isSubmitting ? <LoaderIcon className="size-4 animate-spin" /> : 'Змінити пароль'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </SettingsRow>
  );
};

export default ChangePassword;
