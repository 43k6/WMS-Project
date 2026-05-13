import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  id: number;
  username: string;
  role: string;
  accessToken: string;
  firstName: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  rememberMe: boolean;
  login: (user: User, remember: boolean) => void;
  logout: () => void;
  // الدالة الجديدة لتحديث التوكن فقط عند الـ Refresh
  updateToken: (newToken: string) => void;
  setRememberMe: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      rememberMe: false,

      login: (user, remember) =>
        set({
          user,
          isAuthenticated: true,
          rememberMe: remember,
        }),

      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
        }),

      // تنفيذ تحديث التوكن مع الحفاظ على حالة المستخدم الحالية
      updateToken: (newToken: string) =>
        set((state) => ({
          user: state.user
            ? { ...state.user, accessToken: newToken }
            : null,
        })),

      setRememberMe: (value) => set({ rememberMe: value }),
    }),
    {
      name: "auth-storage",
      partialize: (state) =>
        state.rememberMe
          ? {
              user: state.user,
              isAuthenticated: state.isAuthenticated,
              rememberMe: state.rememberMe,
            }
          : { 
              rememberMe: state.rememberMe,
            },
    }
  )
);