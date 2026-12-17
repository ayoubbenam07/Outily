import crypto from "crypto";
import prisma from "../config/prisma.js";
import { env } from "../config/env.js";
import { toInternationalAlgerianPhone } from "./phoneNormalizer.js";

function sha256(value) {
  return crypto.createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

/**
 * Fires a non-blocking Meta Conversions API (CAPI) Purchase event for deduplication
 * with the frontend Meta Pixel using `event_id = order.reference`.
 * Never throws or blocks order creation.
 *
 * @param {object} order
 */
export async function sendMetaCapiPurchaseEvent(order) {
  try {
    const settings = await prisma.storeSetting.findMany({
      where: { key: { in: ["meta_pixel_id", "meta_capi_token"] } },
    });
    const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));

    const pixelId = map.meta_pixel_id || env.META_PIXEL_ID;
    const accessToken = map.meta_capi_token || env.META_CAPI_TOKEN;

    if (!pixelId || !accessToken) {
      return; // Meta CAPI not configured
    }

    const intlPhone = toInternationalAlgerianPhone(order.customerPhone);
    const nameParts = (order.customerName || "").trim().split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    const payload = {
      data: [
        {
          event_name: "Purchase",
          event_time: Math.floor(Date.now() / 1000),
          event_id: order.reference,
          action_source: "website",
          user_data: {
            ph: [sha256(intlPhone)],
            fn: firstName ? [sha256(firstName)] : undefined,
            ln: lastName ? [sha256(lastName)] : undefined,
            country: [sha256("dz")],
            client_ip_address: order.ipAddress || undefined,
            client_user_agent: order.userAgent || undefined,
          },
          custom_data: {
            currency: "DZD",
            value: order.totalDzd,
            order_id: order.reference,
          },
        },
      ],
    };

    const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => "");
      console.warn(`[MetaCAPI] Failed (${response.status}) for ${order.reference}: ${errBody}`);
    }
  } catch (err) {
    console.warn(`[MetaCAPI] Error for ${order?.reference}:`, err?.message || err);
  }
}
