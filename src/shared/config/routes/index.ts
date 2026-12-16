export const ROUTES = {
  home: '/',
  installationGuide: '/#installation-guide',
  headquarters: '/headquarters',
  hq: {
    root: '/hq',
    plans: '/hq/plans',
    planById: (id: string) => `/hq/plans/${id}`,
  },
  /** Opens a mission file in Arma Plan Maker (external). */
  apmo: (fileUrl: string) => `https://arma-plan-maker.com?file=${encodeURIComponent(fileUrl)}`,
  rules: '/rules',
  weekends: '/weekends',
  weekendByAnchor: (weekendId: string, gameId?: string) =>
    gameId ? `/weekends?game=${encodeURIComponent(gameId)}#${weekendId}` : `/weekends#${weekendId}`,
  news: '/weekends#news',
  newsById: (id: string) => `/news/${id}`,
  squads: '/squads',
  squadById: (id: string) => `/squads/${id}`,
  replays: '/replays',
  missions: {
    root: '/missions',
    create: '/mission/create',
    id: (id: string) => `/missions/${id}`,
  },
  auth: {
    login: '/auth/login',
    signup: '/auth/sign-up',
    forgotPassword: '/auth/forgot-password',
    forgotPasswordConfirm: (token: string) => `/auth/forgot-password/confirm?token=${token}`,
  },
  /** Sign-in requested by a connected app ("Увійти через VTG"). */
  oauth: (uid: string) => `/oauth/${encodeURIComponent(uid)}`,
  user: {
    profile: '/profile',
    profileById: (id: string) => `/profile/${id}`,
  },
  admin: {
    root: '/admin',
    users: '/admin/users',
    servers: '/admin/servers',
    sides: '/admin/sides',
    squads: '/admin/squads',
    weekends: '/admin/weekends',
    islands: '/admin/islands',
    rules: '/admin/rules',
    specializations: '/admin/specializations',
    achievements: '/admin/achievements',
    news: '/admin/news',
    bots: '/admin/bots',
    apiKeys: '/admin/api-keys',
    apps: '/admin/apps',
  },
} as const;
