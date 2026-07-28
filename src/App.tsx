import { RouterProvider } from 'react-router';
import { AppProviders } from '@/core/providers/AppProviders';
import { router } from '@/core/routes';

export const App = (): React.JSX.Element => {
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
};
