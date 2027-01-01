import { ChangePasswordDto, User } from '@/shared/sdk/types';
import { Button } from '@/shared/ui/atoms/button';
import { PasswordInput } from '@/shared/ui/atoms/password-input';
import { zodResolver } from '@hookform/resolvers/zod';
import { FC, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { PASSWORD_REQUIREMENTS, passwordSchema } from '@/shared/lib/password-schema';
import { changePasswordState, ChangePasswordState } from '../state/change-password.state';
import { CheckIcon } from 'lucide-react';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { cn } from '@/shared/utils/cn';
import { SettingsRow } from './profile-elements';
import { SOFT_BUTTON_CLASS_NAME } from '@/shared/ui/design-system';

const schema = z.object({
  oldPassword: z.string().min(1, "Старий пароль є обов'язковим"),
  newPassword: passwordSchema,
});

/** Вимоги до пароля: виконані позначаються, поки людина вводить. */
const PasswordRequirements: FC<{ password: string }> = ({ password }) => (
  <ul aria-label="Вимоги до пароля" className="grid gap-x-3 gap-y-1.5 text-[0.9375rem] leading-tight sm:grid-cols-2">
    {PASSWORD_REQUIREMENTS.map(({ label, isMet }) => {
      const isDone = isMet(password);

      return (
        <li
          key={label}
          className={cn('flex items-center gap-2 last:col-span-full', isDone ? 'text-lime-300' : 'text-zinc-300')}>
          <span aria-hidden className="grid size-3.5 shrink-0 place-items-center">
            {isDone ? (
              <CheckIcon className="size-3.5" strokeWidth={3} />
            ) : (
              <span className="size-2 rounded-full bg-white/28" />
            )}
          </span>
          {label}
          {isDone && <span className="sr-only">, виконано</span>}
        </li>
      );
    })}
  </ul>
);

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
      <Button
        variant="secondary"
        className={SOFT_BUTTON_CLASS_NAME}
        aria-label="Змінити пароль"
        onClick={() => setIsOpen(true)}>
        Змінити
      </Button>
      <FormDialog
        open={isOpen}
        onOpenChange={open => {
          setIsOpen(open);
          if (!open) form.reset();
        }}
        title="Змінити пароль"
        submitLabel="Змінити пароль"
        disabled={!isDirty || !isValid}
        isLoading={isSubmitting}
        onSubmit={() => void form.handleSubmit(onSubmit)()}>
        <PasswordInput
          {...form.register('oldPassword')}
          label="Старий пароль"
          autoComplete="current-password"
          error={form.formState.errors.oldPassword?.message}
          disabled={isSubmitting}
        />
        <PasswordInput
          {...form.register('newPassword')}
          label="Новий пароль"
          autoComplete="new-password"
          disabled={isSubmitting}
        />
        <PasswordRequirements password={form.watch('newPassword')} />
      </FormDialog>
    </SettingsRow>
  );
};

export default ChangePassword;
