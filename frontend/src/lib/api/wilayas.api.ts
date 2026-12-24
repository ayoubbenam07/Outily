import { apiClient } from "./client";
import type { ApiSuccess, WilayaRate } from "@/types/api.types";

export const wilayasApi = {
  async listAll(): Promise<WilayaRate[]> {
    const res = await apiClient.get<ApiSuccess<WilayaRate[]>>("/admin/wilayas");
    return res.data.data;
  },

  async bulkUpdate(
    updates: Array<{
      code: number;
      homePriceDzd: number;
      stopDeskPriceDzd: number;
      returnFeeDzd: number;
      deliveryDays: string;
      isActive: boolean;
    }>
  ) {
    const res = await apiClient.patch<ApiSuccess<WilayaRate[]>>(
      "/admin/wilayas/bulk",
      { wilayas: updates }
    );
    return res.data.data;
  },
};
