import { apiClient } from "./client";
import type {
  ApiSuccess,
  DeliveryType,
  OrderStatus,
  PaginationMeta,
  Product,
  StoreSettingsMap,
  WilayaRate,
} from "@/types/api.types";

const SERVER_API_BASE =
  process.env.BACKEND_ORIGIN
    ? `${process.env.BACKEND_ORIGIN.replace(/\/$/, "")}/api/v1`
    : "https://outily-backend.vercel.app/api/v1";

export interface ListProductsParams {
  category?: string;
  useCase?: string;
  search?: string;
  sort?: "popular" | "price_asc" | "price_desc" | "newest";
  page?: number;
  limit?: number;
}

export interface CreateOrderPayload {
  customerName: string;
  customerPhone: string;
  wilayaCode: number;
  commune: string;
  address?: string;
  deliveryType: DeliveryType;
  items: Array<{
    productId: string;
    bundleId?: string | null;
    quantity: number;
  }>;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
}

export interface OrderCreatedResponse {
  id: string;
  reference: string;
  status: OrderStatus;
  subtotalDzd: number;
  shippingDzd: number;
  totalDzd: number;
  deliveryType: DeliveryType;
  wilayaCode: number;
  commune: string;
  createdAt: string;
}

export interface TrackOrderResponse {
  reference: string;
  status: OrderStatus;
  deliveryType: DeliveryType;
  wilayaCode: number;
  wilayaNameFr?: string;
  commune: string;
  totalDzd: number;
  carrierName?: string | null;
  trackingCode?: string | null;
  createdAt: string;
  updatedAt: string;
  items?: Array<{
    productTitle: string;
    quantity: number;
    unitPriceDzd: number;
  }>;
}

export async function fetchStoreProductsServer(
  params: ListProductsParams = {}
): Promise<{ items: Product[]; meta?: PaginationMeta }> {
  try {
    const qs = new URLSearchParams();
    if (params.category) qs.set("category", params.category);
    if (params.useCase) qs.set("useCase", params.useCase);
    if (params.search) qs.set("search", params.search);
    if (params.sort) qs.set("sort", params.sort);
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));

    const res = await fetch(`${SERVER_API_BASE}/store/products?${qs.toString()}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return { items: [] };
    const json = (await res.json()) as ApiSuccess<Product[]>;
    return { items: json.data ?? [], meta: json.meta };
  } catch {
    return { items: [] };
  }
}

export async function fetchStoreProductBySlugServer(
  slug: string
): Promise<Product | null> {
  try {
    const res = await fetch(
      `${SERVER_API_BASE}/store/products/${encodeURIComponent(slug)}`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as ApiSuccess<Product>;
    return json.data ?? null;
  } catch {
    return null;
  }
}

export async function fetchWilayasServer(): Promise<WilayaRate[]> {
  try {
    const res = await fetch(`${SERVER_API_BASE}/store/wilayas`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as ApiSuccess<WilayaRate[]>;
    return json.data ?? [];
  } catch {
    return [];
  }
}

export async function fetchStoreSettingsServer(): Promise<StoreSettingsMap> {
  try {
    const res = await fetch(`${SERVER_API_BASE}/store/settings`, {
      next: { revalidate: 120 },
    });
    if (!res.ok) return {};
    const json = (await res.json()) as ApiSuccess<StoreSettingsMap>;
    return json.data ?? {};
  } catch {
    return {};
  }
}

export const storeApi = {
  async listProducts(params: ListProductsParams = {}) {
    const res = await apiClient.get<ApiSuccess<Product[]>>("/store/products", {
      params,
    });
    return { items: res.data.data, meta: res.data.meta };
  },
  async getWilayas() {
    const res = await apiClient.get<ApiSuccess<WilayaRate[]>>("/store/wilayas");
    return res.data.data;
  },
  async createOrder(payload: CreateOrderPayload) {
    const res = await apiClient.post<ApiSuccess<OrderCreatedResponse>>(
      "/store/orders",
      payload
    );
    return res.data.data;
  },
  async trackOrder(ref: string, phone: string) {
    const res = await apiClient.get<ApiSuccess<TrackOrderResponse>>(
      "/store/orders/track",
      { params: { ref, phone } }
    );
    return res.data.data;
  },
};
