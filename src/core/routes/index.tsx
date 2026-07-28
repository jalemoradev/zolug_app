import { createBrowserRouter } from 'react-router';
import { ROUTES } from './paths';
import { ProtectedRoute } from './guards/ProtectedRoute';
import { PublicOnlyRoute } from './guards/PublicOnlyRoute';
import { RoleRoute } from './guards/RoleRoute';
import { RoleLanding } from './RoleLanding';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';

export const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.LOGIN,
            lazy: async () => {
              const { LoginScreen } = await import(
                '@/modules/auth/screens/LoginScreen'
              );
              return { Component: LoginScreen };
            },
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { index: true, element: <RoleLanding /> },
          {
            path: ROUTES.DASHBOARD,
            element: <RoleLanding />,
          },
          {
            element: (
              <RoleRoute allowed={['SUPER', 'ADMINISTRATOR', 'COORDINATOR']} />
            ),
            children: [
              {
                path: ROUTES.USERS,
                lazy: async () => {
                  const { UsersScreen } = await import(
                    '@/modules/users/screens/UsersScreen'
                  );
                  return { Component: UsersScreen };
                },
              },
              {
                path: ROUTES.CLIENTS,
                lazy: async () => {
                  const { ClientsScreen } = await import(
                    '@/modules/clients/screens/ClientsScreen'
                  );
                  return { Component: ClientsScreen };
                },
              },
              {
                path: ROUTES.CLIENT_CREATE,
                lazy: async () => {
                  const { CreateClientScreen } = await import(
                    '@/modules/clients/screens/CreateClientScreen'
                  );
                  return { Component: CreateClientScreen };
                },
              },
              {
                // '/create' es estática y gana sobre ':clientId' (ranking de RR).
                path: ROUTES.CLIENT_DETAIL(':clientId'),
                lazy: async () => {
                  const { ClientDetailScreen } = await import(
                    '@/modules/clients/screens/ClientDetailScreen'
                  );
                  return { Component: ClientDetailScreen };
                },
              },
            ],
          },
          {
            element: (
              <RoleRoute
                allowed={['SUPER', 'ADMINISTRATOR', 'COORDINATOR', 'ADVISOR']}
              />
            ),
            children: [
              {
                path: ROUTES.CREDITS,
                lazy: async () => {
                  const { CreditsScreen } = await import(
                    '@/modules/credits/screens/CreditsScreen'
                  );
                  return { Component: CreditsScreen };
                },
              },
              {
                path: ROUTES.CREDIT_DETAIL(':operation'),
                lazy: async () => {
                  const { CreditDetailScreen } = await import(
                    '@/modules/credits/screens/CreditDetailScreen'
                  );
                  return { Component: CreditDetailScreen };
                },
              },
              {
                path: ROUTES.MANAGEMENT,
                lazy: async () => {
                  const { ManagementScreen } = await import(
                    '@/modules/management/screens/ManagementScreen'
                  );
                  return { Component: ManagementScreen };
                },
              },
            ],
          },
          {
            element: <RoleRoute allowed={['SUPER']} />,
            children: [
              {
                path: ROUTES.COMPANY,
                lazy: async () => {
                  const { CompanyScreen } = await import(
                    '@/modules/companies/screens/CompanyScreen'
                  );
                  return { Component: CompanyScreen };
                },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: ROUTES.NOT_FOUND,
    lazy: async () => {
      const { NotFoundScreen } = await import(
        '@/modules/shared/screens/NotFoundScreen'
      );
      return { Component: NotFoundScreen };
    },
  },
]);
