import { makeAutoObservable } from 'mobx';

import { UserModel } from '@/entities/user/user.model';
import { ROUTES } from '@/shared/config/routes';
import { SideType, SquadRole, User, UserRole, UserStatus } from '@/shared/sdk/types';
import { Preloader } from '@/shared/state/loader';
import { authApi, usersApi } from '@/shared/sdk';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { runInAction } from 'mobx';
import { enableStaticRendering } from 'mobx-react-lite';
import { createContext, use } from 'react';

const isServer = typeof window === 'undefined';

// The server renders each page once and never updates it. Without this, computed values of shared states
// (e.g. `profilePageState.user`) stay cached between requests and return the player of an earlier one.
enableStaticRendering(isServer);

export class SessionState {
  constructor() {
    makeAutoObservable(this);
  }

  user: UserModel | null = null;

  preloader = new Preloader();

  isAuthorized = false;

  isSessionReady = false;

  private get roles() {
    return this.user?.data?.roles;
  }

  get canManageRoles() {
    return UserModel.hasAnyRole(this.roles, [
      UserRole.OWNER,
      UserRole.SERVER_ADMIN,
      UserRole.UVK,
    ]);
  }

  get canManageUsers() {
    return this.canManageRoles || this.canModerateUsers;
  }

  get canManageWeekends() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN, UserRole.UVK]);
  }

  get canManageIslands() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN, UserRole.TECH_ADMIN]);
  }

  get canManageServers() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN]);
  }

  get canManageRules() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN]);
  }

  get canManageSpecializations() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN]);
  }

  get canManageAchievements() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN]);
  }

  get canManageApiKeys() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN]);
  }

  /** Apps that sign users in through VTG (OpenID Connect clients). */
  get canManageSsoClients() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN]);
  }

  get canManageSquadsAndSides() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN, UserRole.TECH_ADMIN]);
  }

  get canManageMissions() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN, UserRole.UVK]);
  }

  get canManageNews() {
    return UserModel.hasAnyRole(this.roles, [
      UserRole.OWNER,
      UserRole.SERVER_ADMIN,
      UserRole.TECH_ADMIN,
      UserRole.UVK,
    ]);
  }

  get canManageBotNotifications() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN]);
  }

  get canSendManualBotNotifications() {
    return UserModel.hasAnyRole(this.roles, [
      UserRole.OWNER,
      UserRole.SERVER_ADMIN,
      UserRole.GAME_ADMIN,
      UserRole.MINI_ADMIN,
    ]);
  }

  get canAccessBotNotifications() {
    return this.canManageBotNotifications || this.canSendManualBotNotifications;
  }

  get canReviewMissions() {
    return UserModel.hasAnyRole(this.roles, [UserRole.MISSION_REVIEWER]) || this.canManageMissions;
  }

  get isHasAdminPanelAccess() {
    return (
      this.canManageUsers ||
      this.canManageWeekends ||
      this.canManageIslands ||
      this.canManageServers ||
      this.canManageSquadsAndSides ||
      this.canManageRules ||
      this.canManageSpecializations ||
      this.canManageAchievements ||
      this.canManageApiKeys ||
      this.canManageSsoClients ||
      this.canManageNews ||
      this.canAccessBotNotifications
    );
  }

  get canModerateUsers() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN, UserRole.GAME_ADMIN]);
  }

  get canPermanentlyBanUsers() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN]);
  }

  get isCommunicationMuted() {
    const user = this.user?.data;
    if (!user?.isMuted || user.status !== UserStatus.BANNED || !user.bannedUntil) {
      return false;
    }

    return new Date(user.bannedUntil).getTime() > Date.now();
  }

  get canSeeSensitiveUsersData() {
    return UserModel.hasAnyRole(this.roles, [UserRole.OWNER, UserRole.SERVER_ADMIN]);
  }

  get hasTechAdminAccess() {
    return this.canManageSquadsAndSides || this.canManageIslands;
  }

  get canAccessHeadquarters() {
    const user = this.user?.data;
    const squad = user?.squad;
    const squadRole = user?.squadRole;

    return Boolean(
      squad &&
      squad.side?.type !== SideType.UNASSIGNED &&
      (squad.leader?.id === user?.id || squadRole === SquadRole.SUBLEADER || squadRole === SquadRole.HQ),
    );
  }

  hydrate = (user: User | null) => {
    runInAction(() => {
      this.user = user ? new UserModel(user) : null;
      this.isAuthorized = Boolean(user);
      this.isSessionReady = true;
      this.preloader.stop();
    });
  };

  boot = async () => {
    if (this.isSessionReady) {
      return;
    }

    this.preloader.start();

    try {
      await this.fetchMe();
    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.code === 'ECONNREFUSED' || error.message === 'Network Error') {
          toast.error("Не вдалося з'єднатися з сервером. Повторна спроба через 5 секунд...");

          setTimeout(async () => {
            await this.boot();
          }, 5000);

          return;
        }

        if (error.response?.status === 401) {
          this.hydrate(null);
          return;
        }
      }

      this.hydrate(null);
    } finally {
      this.isSessionReady = true;
      this.preloader.stop();
    }
  };

  fetchMe = async () => {
    const { data } = await usersApi.getMe();

    this.hydrate(data);
  };

  authorize = (user: User) => {
    this.hydrate(user);
  };

  logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Session may already be cleared on the server.
    }

    this.hydrate(null);

    if (typeof window !== 'undefined') {
      window.location.assign(ROUTES.home);
    }
  };
}

/** The session of the request being rendered. Provided by `SessionProvider`, needed only on the server. */
export const RequestSessionContext = createContext<SessionState | null>(null);

/**
 * One server process renders pages for many players at once, so on the server `session` holds no data itself:
 * every read goes to the session of the current request. It works only while a component renders and throws otherwise.
 */
const createServerSession = () =>
  new Proxy(Object.freeze({}) as SessionState, {
    get(_, key) {
      // eslint-disable-next-line react-hooks/rules-of-hooks -- `use` may be called conditionally, unlike other hooks
      const requestSession = use(RequestSessionContext);

      if (!requestSession) {
        throw new Error('session is used outside of SessionProvider');
      }

      return Reflect.get(requestSession, key);
    },
  });

/** The browser has a single player, so there it is one shared instance. */
export const session = isServer ? createServerSession() : new SessionState();

/** The instance `SessionProvider` fills: a new one for every request on the server, the shared one in the browser. */
export const createRequestSession = () => (isServer ? new SessionState() : session);
