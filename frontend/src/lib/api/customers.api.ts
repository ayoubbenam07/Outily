import { apiClient } from "./client";
import type { ApiSuccess, Customer, PaginationMeta } from "@/types/api.types";

export const customersApi = {
  async list(params?: { search?: string; blacklisted?: "true" | "false"; page?: number }) {
    const res = await apiClient.get<ApiSuccess<Customer[]>>("/admin/customers", {
      params,
    });
    return { items: res.data.data, meta: res.data.meta as PaginationMeta | undefined };
  },

  async getById(id: string): Promise<Customer> {
    const res = await apiClient.get<ApiSuccess<Customer>>(`/admin/customers/${id}`);
    return res.data.data;
  },

  async toggleBlacklist(id: string, isBlacklisted: boolean, notes?: string) {
    const res = await apiClient.patch<ApiSuccess<Customer>>(
      `/admin/customers/${id}/blacklist`,
      { isBlacklisted, notes }
    );
    return res.data.data;
  },
};
