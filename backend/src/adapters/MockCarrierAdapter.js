import { generateTrackingCode, mapExternalCarrierStatus } from "./CarrierAdapter.js";

export class MockCarrierAdapter {
  constructor(name, prefix) {
    this.name = name;
    this.prefix = prefix;
  }

  async createParcel(order) {
    const trackingCode = generateTrackingCode(this.prefix);
    return {
      trackingCode,
      carrierStatus: "EXPEDIE",
      labelUrl: `https://labels.outily.dz/${this.name.toLowerCase()}/${trackingCode}.pdf`,
      reference: order.reference,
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
        labelUrl: o.trackingCode
          ? `https://labels.outily.dz/${this.name.toLowerCase()}/${o.trackingCode}.pdf`
          : null,
      })),
    };
  }

  mapStatus(rawStatus) {
    return mapExternalCarrierStatus(rawStatus);
  }
}
