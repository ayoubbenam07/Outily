import { apiClient } from "./client";
import type {
  ApiSuccess,
  CancelReason,
  DeliveryType,
  Order,
  OrderStatus,
  PaginationMeta,
} from "@/types/api.types";

export interface ListOrdersParams {
  status?: OrderStatus | "ATTEMPTS";
  wilayaCode?: number;
  deliveryType?: DeliveryType;
  productId?: string;
  utmCampaign?: string;
  isDuplicate24h?: "true" | "false";
  isSuspectBlacklist?: "true" | "false";
  from?: string;
  to?: string;
  search?: string;
  sortBy?: "createdAt" | "totalDzd" | "status";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

export interface OrdersListResponse {
  items: Order[];
  statusCounts: Record<string, number>;
  meta?: PaginationMeta;
}

export const ordersApi = {
  async list(params: ListOrdersParams = {}): Promise<OrdersListResponse> {
    const res = await apiClient.get<
      ApiSuccess<Order[] | { orders: Order[]; statusCounts?: Record<string, number> }>
    >("/admin/orders", {
      params,
    });
    const payload = res.data.data;
    const items = Array.isArray(payload) ? payload : payload?.orders ?? [];
    const statusCounts = Array.isArray(payload) ? {} : payload?.statusCounts ?? {};
    return { items, statusCounts, meta: res.data.meta };
  },

  async getById(id: string): Promise<Order> {
    const res = await apiClient.get<ApiSuccess<Order>>(`/admin/orders/${id}`);
    return res.data.data;
  },

  async createManual(payload: {
    customerName: string;
    customerPhone: string;
    wilayaCode: number;
    commune: string;
    address?: string;
    deliveryType: DeliveryType;
    discountDzd?: number;
    internalNotes?: string;
    items: Array<{ productId: string; bundleId?: string | null; quantity: number }>;
  }): Promise<Order> {
    const res = await apiClient.post<ApiSuccess<Order>>("/admin/orders", payload);
    return res.data.data;
  },

  async update(
    id: string,
    payload: Partial<{
      customerName: string;
      customerPhone: string;
      wilayaCode: number;
      commune: string;
      address: string | null;
      deliveryType: DeliveryType;
      discountDzd: number;
      internalNotes: string | null;
      items: Array<{ productId: string; bundleId?: string | null; quantity: number }>;
    }>
  ): Promise<Order> {
    const res = await apiClient.patch<ApiSuccess<Order>>(
      `/admin/orders/${id}`,
      payload
    );
    return res.data.data;
  },

  async updateStatus(
    id: string,
    payload: {
      status: OrderStatus;
      cancelReason?: CancelReason;
      callbackAt?: string;
      note?: string;
    }
  ): Promise<Order> {
    const res = await apiClient.patch<ApiSuccess<Order>>(
      `/admin/orders/${id}/status`,
      payload
    );
    return res.data.data;
  },

  async addNote(id: string, note: string): Promise<Order> {
    const res = await apiClient.post<ApiSuccess<Order>>(
      `/admin/orders/${id}/notes`,
      { note }
    );
    return res.data.data;
  },

  async exportCsv(params: ListOrdersParams = {}): Promise<Blob> {
    const res = await apiClient.get("/admin/orders/export", {
      params,
      responseType: "blob",
    });
    return res.data as Blob;
  },
};
