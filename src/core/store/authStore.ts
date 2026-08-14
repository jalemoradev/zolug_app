import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AUTH_STORAGE_KEY } from '@/core/config/constants';
import type { AuthUser } from '@/modules/auth/types/auth.types';

interface AuthState {
  /** Pista optimista de UX. La verdad del rol la da /auth/me. Nunca hay token aquí. */
  user: AuthUser | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean;
  setSession: (user: AuthUser) => void;
  logout: () => void;
  setHydrated: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      _hasHydrated: false,
      setSession: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
      setHydrated: () => set({ _hasHydrated: true }),
    }),
    {
      name: AUTH_STORAGE_KEY,
      // Se persiste SOLO la pista de UX, jamás un token.
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
