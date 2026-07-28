export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  COMPANY: '/dashboard/company',
  USERS: '/dashboard/users',
  CLIENTS: '/dashboard/clients',
  CLIENT_CREATE: '/dashboard/clients/create',
  CLIENT_DETAIL: (clientId: string) => `/dashboard/clients/${clientId}`,
  CLIENT_EDIT: (clientId: string) => `/dashboard/clients/${clientId}/edit`,
  CREDITS: '/dashboard/credits',
  CREDIT_DETAIL: (operation: string) => `/dashboard/credits/${operation}`,
  MANAGEMENT: '/dashboard/management',
  NOT_FOUND: '*',
} as const;
