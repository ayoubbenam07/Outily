import { apiClient } from "./client";
import type {
  AdPlatform,
  AdSpendLog,
  ApiSuccess,
  CarrierPayout,
  FixedExpense,
  ForeignCurrency,
  PayoutStatus,
} from "@/types/api.types";

export interface PnlSummary {
  revenueDzd: number;
  cogsDzd: number;
  packagingDzd: number;
  adSpendDzd: number;
  returnFeesDzd: number;
  fixedExpensesDzd: number;
  netProfitDzd: number;
  marginPercent: number;
  byProduct?: Array<{
    productId: string;
    titleFr: string;
    unitsDelivered: number;
    revenueDzd: number;
    cogsDzd: number;
    profitDzd: number;
  }>;
}

export const financeApi = {
  async getPnl(params?: { from?: string; to?: string }): Promise<PnlSummary> {
    const res = await apiClient.get<ApiSuccess<PnlSummary>>("/admin/finance/pnl", {
      params,
    });
    return res.data.data;
  },

  async listAdSpend(): Promise<AdSpendLog[]> {
    const res = await apiClient.get<ApiSuccess<AdSpendLog[]>>(
      "/admin/finance/ad-spend"
    );
    return res.data.data;
  },

  async createAdSpend(payload: {
    date: string;
    platform: AdPlatform;
    productId?: string;
    campaignName?: string;
    amountForeign: number;
    currency: ForeignCurrency;
    exchangeRate: number;
    notes?: string;
  }): Promise<AdSpendLog> {
    const res = await apiClient.post<ApiSuccess<AdSpendLog>>(
      "/admin/finance/ad-spend",
      payload
    );
    return res.data.data;
  },

  async deleteAdSpend(id: string): Promise<void> {
    await apiClient.delete(`/admin/finance/ad-spend/${id}`);
  },

  async listPayouts(): Promise<CarrierPayout[]> {
    const res = await apiClient.get<ApiSuccess<CarrierPayout[]>>(
      "/admin/finance/payouts"
    );
    return res.data.data;
  },

  async createPayout(payload: {
    carrierName: string;
    periodStart: string;
    periodEnd: string;
    expectedDzd: number;
    receivedDzd: number;
    status: PayoutStatus;
    reference?: string;
    notes?: string;
  }): Promise<CarrierPayout> {
    const res = await apiClient.post<ApiSuccess<CarrierPayout>>(
      "/admin/finance/payouts",
      payload
    );
    return res.data.data;
  },

  async listExpenses(): Promise<FixedExpense[]> {
    const res = await apiClient.get<ApiSuccess<FixedExpense[]>>(
      "/admin/finance/expenses"
    );
    return res.data.data;
  },

  async createExpense(payload: {
    date: string;
    category: string;
    description: string;
    amountDzd: number;
  }): Promise<FixedExpense> {
    const res = await apiClient.post<ApiSuccess<FixedExpense>>(
      "/admin/finance/expenses",
      payload
    );
    return res.data.data;
  },

  async deleteExpense(id: string): Promise<void> {
    await apiClient.delete(`/admin/finance/expenses/${id}`);
  },
};
