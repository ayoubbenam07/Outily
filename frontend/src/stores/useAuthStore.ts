import { create } from "zustand";
import type { AuthUser } from "@/types/api.types";

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  isInitialized: boolean;
  setSession: (accessToken: string, user: AuthUser) => void;
  setUser: (user: AuthUser | null) => void;
  clearSession: () => void;
  setInitialized: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  isInitialized: false,
  setSession: (accessToken, user) =>
    set({ accessToken, user, isInitialized: true }),
  setUser: (user) => set({ user }),
  clearSession: () =>
    set({ accessToken: null, user: null, isInitialized: true }),
  setInitialized: (value) => set({ isInitialized: value }),
}));
