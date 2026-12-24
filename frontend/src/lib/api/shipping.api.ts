import { apiClient } from "./client";
import type { ApiSuccess, Order, ReturnResolution } from "@/types/api.types";

export type SupportedCarrier =
  | "YALIDINE"
  | "ZR_EXPRESS"
  | "MAYSTRO"
  | "ECOTRACK";

export const shippingApi = {
  async listReady(wilayaCode?: number): Promise<Order[]> {
    const res = await apiClient.get<ApiSuccess<Order[]>>(
      "/admin/shipping/ready",
      { params: wilayaCode ? { wilayaCode } : undefined }
    );
    return res.data.data;
  },

  async pushCarrier(orderIds: string[], carrierName: SupportedCarrier) {
    const res = await apiClient.post<
      ApiSuccess<{ pushed: number; failed: number; results: unknown[] }>
    >("/admin/shipping/push-carrier", { orderIds, carrierName });
    return res.data.data;
  },

  async generateLabels(orderIds: string[]) {
    const res = await apiClient.post<
      ApiSuccess<{ labels: Array<{ reference: string; trackingCode?: string; html?: string }> }>
    >("/admin/shipping/labels", { orderIds });
    return res.data.data;
  },

  async listReturns(resolution?: ReturnResolution): Promise<Order[]> {
    const res = await apiClient.get<ApiSuccess<Order[]>>(
      "/admin/shipping/returns",
      { params: resolution ? { resolution } : undefined }
    );
    return res.data.data;
  },

  async resolveReturn(
    orderId: string,
    resolution: "RESTOCKED" | "DAMAGED_LOSS",
    note?: string
  ) {
    const res = await apiClient.post<ApiSuccess<Order>>(
      `/admin/shipping/returns/${orderId}/resolve`,
      { resolution, note }
    );
    return res.data.data;
  },
};
