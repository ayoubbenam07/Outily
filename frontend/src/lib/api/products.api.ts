import { apiClient } from "./client";
import type { ApiSuccess, Product } from "@/types/api.types";

export const productsApi = {
  async list(): Promise<Product[]> {
    const res = await apiClient.get<ApiSuccess<Product[]>>("/admin/products");
    return res.data.data;
  },

  async getById(id: string): Promise<Product> {
    const res = await apiClient.get<ApiSuccess<Product>>(`/admin/products/${id}`);
    return res.data.data;
  },

  async create(payload: Record<string, unknown>): Promise<Product> {
    const res = await apiClient.post<ApiSuccess<Product>>(
      "/admin/products",
      payload
    );
    return res.data.data;
  },

  async update(id: string, payload: Record<string, unknown>): Promise<Product> {
    const res = await apiClient.patch<ApiSuccess<Product>>(
      `/admin/products/${id}`,
      payload
    );
    return res.data.data;
  },

  async adjustStock(id: string, delta: number, reason?: string): Promise<Product> {
    const res = await apiClient.patch<ApiSuccess<Product>>(
      `/admin/products/${id}/stock`,
      {
        mode: delta >= 0 ? "INCREMENT" : "DECREMENT",
        quantity: Math.abs(delta),
        reason,
      }
    );
    return res.data.data;
  },

  async uploadImage(file: File, folder?: string): Promise<{ url: string; publicId: string }> {
    const formData = new FormData();
    formData.append("image", file);
    if (folder) formData.append("folder", folder);

    const res = await apiClient.post<
      ApiSuccess<{ url: string; publicId: string }>
    >("/admin/uploads/image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data.data;
  },

  async remove(id: string): Promise<{ action: "ARCHIVED" | "DELETED"; id?: string }> {
    const res = await apiClient.delete<
      ApiSuccess<{ action: "ARCHIVED" | "DELETED"; id?: string }>
    >(`/admin/products/${id}`);
    return res.data.data;
  },
};
