import { UsersState } from '@/entities/user/user-list.state';
import { Loader } from '@/shared/state/loader';
import { Visibility } from '@/shared/state/visibility';
import { squadsApi } from '@/shared/sdk';
import { FindUsersDto, InviteToSquadDto, Squad, SquadInvitation } from '@/shared/sdk/types';
import { makeAutoObservable } from 'mobx';
import toast from 'react-hot-toast';

const findUsersWithoutSquadParams = (params: Partial<FindUsersDto> = {}): FindUsersDto => ({
  hasSquad: false,
  take: 50,
  skip: 0,
  ...params,
});

const INVITED_MESSAGE = 'User already has an invitation to this squad';

const ERROR_MESSAGES: Record<string, string> = {
  [INVITED_MESSAGE]: 'Цей гравець уже має запрошення до вашого загону',
  'User already in a squad': 'Цей гравець уже в загоні',
};

export class InviteToSquadState {
  constructor() {
    makeAutoObservable(this);
  }

  loader = new Loader();

  users = new UsersState();

  /** Players who are known to have a pending invitation: the API does not tell this about other players. */
  invitedUserIds: string[] = [];

  visibility = new Visibility<{
    squad: Squad;
  }>();

  init = async () => {
    await this.users.pagination.loadAll(findUsersWithoutSquadParams());
  };

  inviteToSquad = async (dto: InviteToSquadDto, onSuccess?: (invitation: SquadInvitation) => void) => {
    try {
      this.loader.start();
      const { data: invitation } = await squadsApi.inviteToSquad(dto);

      this.invitedUserIds.push(dto.userId);
      toast.success('Запрошення успішно надіслано');

      this.visibility.close();
      this.users.reset();

      onSuccess?.(invitation);
    } catch (error: any) {
      const message = error?.response?.data?.message;
      toast.error(ERROR_MESSAGES[message] ?? (message || 'Не вдалося надіслати запрошення'));

      if (message === INVITED_MESSAGE) {
        this.invitedUserIds.push(dto.userId);
        this.visibility.close();
      }
    } finally {
      this.loader.stop();
    }
  };

  reset = () => {
    this.users.reset();
  };
}

export const inviteToSquadState = new InviteToSquadState();
