declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export interface UtmParams {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
}

const UTM_STORAGE_KEY = "outily_utm";
const FIRED_PURCHASE_PREFIX = "outily_pixel_purchase_";

export function captureUtmFromUrl(): UtmParams {
  if (typeof window === "undefined") return {};
  const search = new URLSearchParams(window.location.search);
  const utmSource = search.get("utm_source") || undefined;
  const utmMedium = search.get("utm_medium") || undefined;
  const utmCampaign = search.get("utm_campaign") || undefined;
  const utmContent = search.get("utm_content") || undefined;

  if (utmSource || utmMedium || utmCampaign || utmContent) {
    const payload: UtmParams = { utmSource, utmMedium, utmCampaign, utmContent };
    try {
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
    return payload;
  }
  return getStoredUtm();
}

export function getStoredUtm(): UtmParams {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UtmParams) : {};
  } catch {
    return {};
  }
}

export function trackViewContent(params: {
  contentId: string;
  contentName: string;
  valueDzd: number;
}) {
  if (typeof window === "undefined" || !window.fbq) return;
  window.fbq("track", "ViewContent", {
    content_ids: [params.contentId],
    content_name: params.contentName,
    content_type: "product",
    value: params.valueDzd,
    currency: "DZD",
  });
}

export function trackInitiateCheckout(params: {
  contentIds: string[];
  valueDzd: number;
}) {
  if (typeof window === "undefined" || !window.fbq) return;
  window.fbq("track", "InitiateCheckout", {
    content_ids: params.contentIds,
    content_type: "product",
    value: params.valueDzd,
    currency: "DZD",
  });
}

export function trackPurchaseOnce(params: {
  reference: string;
  valueDzd: number;
  contentIds?: string[];
}) {
  if (typeof window === "undefined" || !window.fbq) return;
  try {
    const key = `${FIRED_PURCHASE_PREFIX}${params.reference}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    // Proceed even if sessionStorage is restricted
  }

  window.fbq(
    "track",
    "Purchase",
    {
      content_ids: params.contentIds ?? [],
      content_type: "product",
      value: params.valueDzd,
      currency: "DZD",
    },
    { eventID: params.reference }
  );
}
