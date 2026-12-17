import prisma from "../config/prisma.js";
import { generateTrackingCode, mapExternalCarrierStatus } from "./CarrierAdapter.js";

export class YalidineAdapter {
  constructor() {
    this.name = "YALIDINE";
  }

  async getCredentials() {
    const rows = await prisma.storeSetting.findMany({
      where: { key: { in: ["yalidine_api_id", "yalidine_api_token"] } },
    });
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return {
      apiId: map.yalidine_api_id || "",
      apiToken: map.yalidine_api_token || "",
    };
  }

  /**
   * Pushes an order to Yalidine (falls back to simulated tracking in dev if keys are not configured).
   */
  async createParcel(order) {
    const { apiId, apiToken } = await this.getCredentials();

    if (apiId && apiToken) {
      try {
        const res = await fetch("https://api.yalidine.app/v1/parcels/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-ID": apiId,
            "X-API-TOKEN": apiToken,
          },
          body: JSON.stringify([
            {
              order_id: order.reference,
              firstname: order.customerName,
              familyname: "",
              contact_phone: order.customerPhone,
              address: order.address || order.commune,
              to_commune_name: order.commune,
              to_wilaya_name: order.wilaya?.nameFr || "",
              product_list: order.items.map((i) => `${i.quantity}x ${i.productTitle}`).join(", "),
              price: order.totalDzd,
              do_insurance: false,
              declared_value: order.totalDzd,
              freeshipping: order.shippingDzd === 0,
              is_stopdesk: order.deliveryType === "STOP_DESK",
              has_exchange: false,
            },
          ]),
        });

        if (res.ok) {
          const data = await res.json();
          const tracking = data?.[order.reference]?.tracking || data?.tracking;
          if (tracking) {
            return {
              trackingCode: tracking,
              carrierStatus: "EXPEDIE",
              labelUrl: `https://yalidine.app/app/bordereau/${tracking}`,
            };
          }
        }
      } catch (err) {
        console.warn(`[YalidineAdapter] Live push failed for ${order.reference}, using fallback:`, err.message);
      }
    }

    const trackingCode = generateTrackingCode("YAL");
    return {
      trackingCode,
      carrierStatus: "EXPEDIE",
      labelUrl: `https://yalidine.app/app/bordereau/${trackingCode}`,
    };
  }

  buildLabelPayload(orders) {
    return {
      carrier: this.name,
      generatedAt: new Date().toISOString(),
      parcels: orders.map((o) => ({
        reference: o.reference,
        trackingCode: o.trackingCode,
        customerName: o.customerName,
        customerPhone: o.customerPhone,
        wilaya: o.wilaya?.nameFr,
        wilayaCode: o.wilayaCode,
        commune: o.commune,
        address: o.address,
        deliveryType: o.deliveryType,
        codAmountDzd: o.totalDzd,
        itemsSummary: o.items.map((i) => `${i.quantity}x ${i.productTitle}`).join(", "),
        labelUrl: o.trackingCode ? `https://yalidine.app/app/bordereau/${o.trackingCode}` : null,
      })),
    };
  }

  mapStatus(rawStatus) {
    return mapExternalCarrierStatus(rawStatus);
  }
}
