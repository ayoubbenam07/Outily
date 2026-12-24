import { apiClient } from "./client";
import type { ApiSuccess, Order } from "@/types/api.types";

export interface OverviewKpis {
  totalOrders: number;
  confirmedOrders: number;
  deliveredOrders: number;
  returnedOrders: number;
  confirmationRate: number;
  deliveryRate: number;
  returnRate: number;
  revenueDzd?: number;
  adSpendDzd?: number;
  netProfitDzd?: number;
  deltas?: Record<string, number>;
}

export interface FunnelPoint {
  date: string;
  received: number;
  confirmed: number;
  delivered: number;
}

export interface ActionQueueData {
  staleNewOrders: Order[];
  dueCallbacks: Order[];
  lowStockProducts: Array<{
    id: string;
    titleFr: string;
    sku: string;
    stock: number;
    lowStockThreshold: number;
  }>;
  stuckParcels: Order[];
  pendingReturnsCount: number;
}

export interface TopWilayaItem {
  wilayaCode: number;
  nameFr: string;
  ordersCount: number;
  deliveredCount: number;
  revenueDzd: number;
}

export const analyticsApi = {
  async getKpis(params?: { from?: string; to?: string }) {
    const res = await apiClient.get<ApiSuccess<OverviewKpis>>(
      "/admin/overview/kpis",
      { params }
    );
    return res.data.data;
  },

  async getFunnelChart(params?: { from?: string; to?: string }) {
    const res = await apiClient.get<ApiSuccess<FunnelPoint[]>>(
      "/admin/overview/funnel-chart",
      { params }
    );
    return res.data.data;
  },

  async getActionQueue() {
    const res = await apiClient.get<ApiSuccess<ActionQueueData>>(
      "/admin/overview/action-queue"
    );
    return res.data.data;
  },

  async getTopWilayas(params?: { from?: string; to?: string }) {
    const res = await apiClient.get<ApiSuccess<TopWilayaItem[]>>(
      "/admin/overview/top-wilayas",
      { params }
    );
    return res.data.data;
  },

  async getUtm(params?: { from?: string; to?: string }) {
    const res = await apiClient.get<
      ApiSuccess<
        Array<{
          utmCampaign: string;
          utmContent: string;
          leads: number;
          confirmed: number;
          delivered: number;
          revenueDzd: number;
        }>
      >
    >("/admin/analytics/utm", { params });
    return res.data.data;
  },

  async getDeliveryModes(params?: { from?: string; to?: string }) {
    const res = await apiClient.get<
      ApiSuccess<
        Array<{
          deliveryType: string;
          orders: number;
          delivered: number;
          deliveryRate: number;
        }>
      >
    >("/admin/analytics/delivery-modes", { params });
    return res.data.data;
  },

  async getCancelReasons(params?: { from?: string; to?: string }) {
    const res = await apiClient.get<
      ApiSuccess<Array<{ reason: string; count: number }>>
    >("/admin/analytics/cancel-reasons", { params });
    return res.data.data;
  },

  async getStaffPerformance(params?: { from?: string; to?: string }) {
    const res = await apiClient.get<
      ApiSuccess<
        Array<{
          userId: string;
          name: string;
          handled: number;
          confirmed: number;
          delivered: number;
          confirmationRate: number;
        }>
      >
    >("/admin/analytics/staff-performance", { params });
    return res.data.data;
  },
};
