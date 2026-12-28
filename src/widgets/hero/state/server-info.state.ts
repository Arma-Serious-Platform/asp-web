import { serversApi } from '@/shared/sdk';
import { Server } from '@/shared/sdk/types';
import { makeAutoObservable, runInAction } from 'mobx';

class ServerInfoState {
  constructor() {
    makeAutoObservable(this);
  }

  servers: Server[] = [];

  /** Відповідь уже була, навіть якщо сервера в ній немає. */
  isLoaded = false;

  get server() {
    return this.servers.at(0) ?? null;
  }

  fetchServers = async () => {
    let servers: Server[] = [];

    try {
      servers = (await serversApi.findServers({ fetchActualInfo: true })).data;
    } catch {
      // Без даних про сервер сторінка показує, що він недоступний.
    }

    runInAction(() => {
      this.servers = servers;
      this.isLoaded = true;
    });
  };
}

export const serverInfoState = new ServerInfoState();
export { ServerInfoState };
