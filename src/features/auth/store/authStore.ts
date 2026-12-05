import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "../types/auth.type";
import { authService } from "../services/authService";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;

  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      // Login
      login: async (username: string, password: string) => {
        const user = await authService.login(username, password);

        if (user) {
          set({
            user,
            token: `fake-jwt-token-${user.role}`,
            isAuthenticated: true,
          });
          return true;
        }
        return false;
      },

      // Logout
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: "auth-storage", // unique name
    },
  ),
);
