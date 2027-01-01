import { session } from '@/entities/session/session.state';
import { UserAdminActionsState } from '@/app/(authorized)/admin/users/state/admin-actions.state';
import { ChangeAvatarState } from './change-avatar.state';
import { ChangeNicknameState } from './change-nickname.state';
import { InviteToSquadState } from './invite-to-squad.state';
import { UserHistoryState } from './user-history.state';
import { UserMissionsState } from './user-missions.state';
import { UserStatsState } from './user-stats.state';
import { UserWarningsState } from './user-warnings.state';
import { DisconnectSteamState } from './disconnect-steam.state';
import { Loader } from '@/shared/state/loader';
import { usersApi } from '@/shared/sdk';
import { Achievement, SquadRole, UpdateUserDto, User } from '@/shared/sdk/types';
import { makeAutoObservable } from 'mobx';
import toast from 'react-hot-toast';

class UserProfileState {
  constructor(isOwnProfile = true) {
    makeAutoObservable(this);

    this.isOwnProfile = isOwnProfile;
  }

  isOwnProfile: boolean;

  otherUser: User | null = null;
  notFound = false;
  failed = false;
  /** Grows after every change on the page, so that the history is loaded again. */
  revision = 0;
  private lastRequestId = 0;
  loader = new Loader();
  socialsLoader = new Loader();
  avatar = new ChangeAvatarState();
  nickname = new ChangeNicknameState();
  steamDisconnect = new DisconnectSteamState();
  adminActions = new UserAdminActionsState();
  stats = new UserStatsState();
  history = new UserHistoryState();
  warnings = new UserWarningsState();
  missions = new UserMissionsState();
  invite = new InviteToSquadState();

  get user() {
    return this.isOwnProfile ? session.user?.data : this.otherUser;
  }

  // Mirror the API: other users' SteamID is returned only to admins.
  get canSeeOtherUserSteamId() {
    return !this.isOwnProfile && session.canSeeSensitiveUsersData;
  }

  get canModerateOtherUser() {
    return !this.isOwnProfile && session.canModerateUsers;
  }

  /** The viewer's squad, when the viewer may invite this player to it. */
  get squadToInvite() {
    const viewer = session.user?.data;
    const squad = viewer?.squad;

    if (this.isOwnProfile || !this.otherUser || this.otherUser.squad || !viewer || !squad) return null;

    return squad.leader?.id === viewer.id || viewer.squadRole === SquadRole.SUBLEADER ? squad : null;
  }

  setUserAchievements = (achievements: Achievement[]) => {
    if (this.isOwnProfile && session.user?.data) {
      session.user.update({ ...session.user.data, achievements });
      return;
    }

    if (this.otherUser) {
      this.otherUser = { ...this.otherUser, achievements };
    }
  };

  private isCurrentOtherUser = (userIdOrNickname?: string) => {
    if (!this.otherUser || !userIdOrNickname) return false;

    return [this.otherUser.id, this.otherUser.nickname, encodeURIComponent(this.otherUser.nickname)].includes(
      userIdOrNickname,
    );
  };

  init = async (userIdOrNickname?: string, options?: { refresh?: boolean }) => {
    const shouldFetchOwnProfile = this.isOwnProfile && !userIdOrNickname;

    this.failed = false;

    try {
      if (shouldFetchOwnProfile) {
        this.loader.start();
        await session.fetchMe();
      } else if (!this.isOwnProfile || userIdOrNickname) {
        this.loader.start();
        const requestId = ++this.lastRequestId;
        this.notFound = false;
        // Do not show the previous player while another one is loading.
        if (!options?.refresh && !this.isCurrentOtherUser(userIdOrNickname)) this.otherUser = null;

        const { data: otherUserData } = await usersApi.getUserByIdOrNickname(userIdOrNickname || '');
        if (requestId !== this.lastRequestId) return;

        // The API answers with an empty body when there is no such player.
        this.otherUser = otherUserData?.id ? otherUserData : null;
        this.notFound = !this.otherUser;
      }

      if (options?.refresh) this.revision += 1;
    } catch (error) {
      console.error(error);
      this.failed = true;
      toast.error('Не вдалося завантажити профіль користувача');
    } finally {
      if (shouldFetchOwnProfile || !this.isOwnProfile || userIdOrNickname) {
        this.loader.stop();
      }
    }
  };

  updateUser = async (dto: UpdateUserDto) => {
    try {
      this.socialsLoader.start();
      await usersApi.updateMe(dto);
      await this.init(undefined, { refresh: true });
      toast.success('Соціальні мережі оновлено');
    } catch {
      toast.error('Не вдалося оновити соціальні мережі');
    } finally {
      this.socialsLoader.stop();
    }
  };
}

export { UserProfileState };
