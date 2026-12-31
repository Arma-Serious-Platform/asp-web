import { FC, useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';

import { PlayerSubject } from '@/entities/user/ui/player-subject';
import { CreateUserWarningResponse } from '@/shared/sdk/types';
import { Textarea } from '@/shared/ui/atoms/textarea';
import { FormDialog } from '@/shared/ui/organisms/form-dialog';
import { issueUserWarningState, IssueUserWarningState } from '../state/issue-user-warning.state';

const MIN_REASON_LENGTH = 3;

const IssueUserWarningModal: FC<{
  model?: IssueUserWarningState;
  onSuccess?: (response: CreateUserWarningResponse) => void;
}> = observer(({ model = issueUserWarningState, onSuccess }) => {
  const [reason, setReason] = useState('');
  const [hasError, setHasError] = useState(false);
  const { isOpen, payload } = model.visibility;
  const isReasonValid = reason.trim().length >= MIN_REASON_LENGTH;

  useEffect(() => {
    setReason('');
    setHasError(false);
  }, [isOpen]);

  const submit = () => {
    if (!isReasonValid) {
      setHasError(true);
      return;
    }

    model.issueWarning(reason.trim(), onSuccess);
  };

  return (
    <FormDialog
      open={isOpen}
      onOpenChange={model.visibility.switch}
      title="Видати попередження"
      submitLabel="Видати"
      isLoading={model.loader.isLoading}
      onSubmit={submit}>
      {payload?.user && <PlayerSubject user={payload.user} />}
      <Textarea
        autoFocus
        label="Причина"
        value={reason}
        error={hasError && !isReasonValid ? 'Вкажіть причину' : undefined}
        onChange={event => setReason(event.target.value)}
      />
    </FormDialog>
  );
});

export { IssueUserWarningModal };
