import { authApi } from '@/shared/sdk';
import { ForgotPasswordDto } from '@/shared/sdk/types';
import { makeAutoObservable } from 'mobx';

import { getApiMessage } from '../../lib/request-error';

export class ForgotPasswordState {
  constructor() {
    makeAutoObservable(this);
  }

  isSended = false;
  isAlreadySended = false;

  setSended = (sended: boolean) => {
    this.isSended = sended;
  };

  setAlreadySended = (alreadySended: boolean) => {
    this.isAlreadySended = alreadySended;
  };

  forgotPassword = async (dto: ForgotPasswordDto) => {
    try {
      await authApi.forgotPassword(dto);

      this.setSended(true);
    } catch (error) {
      if (getApiMessage(error) === 'Reset password token is still valid') {
        this.setAlreadySended(true);

        return;
      }

      throw error;
    }
  };

  reset = () => {
    this.setSended(false);
    this.setAlreadySended(false);
  };
}

const forgotPasswordState = new ForgotPasswordState();

export { forgotPasswordState };
