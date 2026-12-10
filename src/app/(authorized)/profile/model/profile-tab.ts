export enum ProfileTab {
  PROFILE = 'profile',
  STATS = 'stats',
  CHAT = 'chat',
  SQUAD = 'squad',
  SETTINGS = 'settings',
  // Колишні окремі вкладки: посилання на них відкривають потрібну частину налаштувань.
  NOTIFICATIONS = 'notifications',
  SECURITY = 'security',
  APPS = 'apps',
}

export const SETTINGS_SECTIONS: ProfileTab[] = [ProfileTab.NOTIFICATIONS, ProfileTab.SECURITY, ProfileTab.APPS];
