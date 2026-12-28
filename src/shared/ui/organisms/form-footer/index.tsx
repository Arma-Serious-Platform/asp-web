import { FC } from 'react';

import { Button } from '@/shared/ui/atoms/button';
import { SubmitButton } from '@/shared/ui/atoms/submit-button';
import { DrawerFooter } from '@/shared/ui/organisms/drawer';

/** Кнопки великого вікна з формою: «Скасувати» і надсилання форми. */
export const FormFooter: FC<{
  submitLabel: string;
  onCancel: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}> = ({ submitLabel, onCancel, isLoading, disabled }) => (
  <DrawerFooter>
    <Button type="button" variant="soft" onClick={onCancel}>
      Скасувати
    </Button>
    <SubmitButton type="submit" isLoading={isLoading} disabled={disabled}>
      {submitLabel}
    </SubmitButton>
  </DrawerFooter>
);
