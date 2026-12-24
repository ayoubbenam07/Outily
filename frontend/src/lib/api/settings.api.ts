import { apiClient } from "./client";
import type { ApiSuccess, AuthUser, Role, StoreSettingsMap } from "@/types/api.types";

export const settingsApi = {
  async getSettings(): Promise<StoreSettingsMap> {
    const res = await apiClient.get<ApiSuccess<StoreSettingsMap>>("/admin/settings");
    return res.data.data;
  },

  async upsertSettings(entries: Array<{ key: string; value: string }>) {
    const res = await apiClient.put<ApiSuccess<StoreSettingsMap>>(
      "/admin/settings",
      { settings: entries }
    );
    return res.data.data;
  },

  async listUsers(): Promise<AuthUser[]> {
    const res = await apiClient.get<ApiSuccess<AuthUser[]>>("/admin/users");
    return res.data.data;
  },

  async createUser(payload: {
    name: string;
    email: string;
    password: string;
    role: Role;
  }): Promise<AuthUser> {
    const res = await apiClient.post<ApiSuccess<AuthUser>>("/admin/users", payload);
    return res.data.data;
  },

  async toggleUserActive(id: string, isActive: boolean): Promise<AuthUser> {
    const res = await apiClient.patch<ApiSuccess<AuthUser>>(`/admin/users/${id}`, {
      isActive,
    });
    return res.data.data;
  },
};
