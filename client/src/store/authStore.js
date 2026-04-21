import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      role: null,

      setAuth: (token, user, role) =>
        set({
          token,
          user,
          role,
          isAuthenticated: !!token,
        }),

      logout: () =>
        set({
          token: null,
          user: null,
          isAuthenticated: false,
          role: null,
        }),

      setUser: (user) =>
        set({ user }),

      isAdmin: () => {
        const state = useAuthStore.getState();
        return state.role === 'admin';
      },

      isUser: () => {
        const state = useAuthStore.getState();
        return state.role === 'user';
      },
    }),
    {
      name: 'auth-store',
    }
  )
);
