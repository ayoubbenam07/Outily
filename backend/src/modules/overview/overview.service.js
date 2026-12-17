import prisma from "../../config/prisma.js";
import { ROLES } from "../../config/constants.js";

function resolveDateRange(fromStr, toStr) {
  const to = toStr ? new Date(toStr) : new Date();
  if (toStr && /^\d{4}-\d{2}-\d{2}$/.test(toStr)) {
    to.setUTCHours(23, 59, 59, 999);
  }
  const from = fromStr
    ? new Date(fromStr)
    : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
  if (fromStr && /^\d{4}-\d{2}-\d{2}$/.test(fromStr)) {
    from.setUTCHours(0, 0, 0, 0);
  }
  return { from, to };
}

function pctDelta(current, previous) {
  if (!previous) return current > 0 ? 100 : 0;
  return Number((((current - previous) / previous) * 100).toFixed(2));
}

async function computePeriodKpis(from, to, isAdmin) {
  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: from, lte: to } },
    select: {
      status: true,
      totalDzd: true,
      shippingDzd: true,
      returnFeeDzd: true,
      items: isAdmin
        ? {
            select: {
              quantity: true,
              unitCostDzd: true,
              packagingCostDzd: true,
            },
          }
        : false,
    },
  });

  const totalOrders = orders.length;
  const confirmedStatuses = new Set([
    "CONFIRMED",
    "SHIPPED",
    "IN_TRANSIT",
    "AT_DESK",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "RETURN_IN_PROGRESS",
    "RETURNED",
  ]);
  const shippedStatuses = new Set([
    "SHIPPED",
    "IN_TRANSIT",
    "AT_DESK",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "RETURN_IN_PROGRESS",
    "RETURNED",
  ]);

  let confirmedOrders = 0;
  let shippedOrders = 0;
  let deliveredOrders = 0;
  let returnedOrders = 0;
  let cancelledOrders = 0;
  let totalOrderValueDzd = 0;

  let deliveredRevenueDzd = 0;
  let deliveredCogsDzd = 0;
  let shippedPackagingDzd = 0;
  let returnCostDzd = 0;

  for (const o of orders) {
    totalOrderValueDzd += o.totalDzd;
    if (confirmedStatuses.has(o.status)) confirmedOrders++;
    if (shippedStatuses.has(o.status)) {
      shippedOrders++;
      if (isAdmin && Array.isArray(o.items)) {
        for (const item of o.items) {
          shippedPackagingDzd += item.packagingCostDzd * item.quantity;
        }
      }
    }
    if (o.status === "DELIVERED") {
      deliveredOrders++;
      if (isAdmin) {
        deliveredRevenueDzd += o.totalDzd - o.shippingDzd;
        if (Array.isArray(o.items)) {
          for (const item of o.items) {
            deliveredCogsDzd += item.unitCostDzd * item.quantity;
          }
        }
      }
    }
    if (o.status === "RETURNED") {
      returnedOrders++;
      if (isAdmin) {
        returnCostDzd += o.returnFeeDzd;
      }
    }
    if (o.status === "CANCELLED") cancelledOrders++;
  }

  const confirmationRate =
    totalOrders > 0 ? Number(((confirmedOrders / totalOrders) * 100).toFixed(2)) : 0;
  const closedDeliveries = deliveredOrders + returnedOrders;
  const deliveryRate =
    closedDeliveries > 0
      ? Number(((deliveredOrders / closedDeliveries) * 100).toFixed(2))
      : 0;
  const averageOrderValueDzd =
    totalOrders > 0 ? Math.round(totalOrderValueDzd / totalOrders) : 0;

  const operational = {
    totalOrders,
    confirmedOrders,
    shippedOrders,
    deliveredOrders,
    returnedOrders,
    cancelledOrders,
    confirmationRate,
    deliveryRate,
    averageOrderValueDzd,
  };

  if (!isAdmin) {
    return operational;
  }

  const adAgg = await prisma.adSpendLog.aggregate({
    where: { date: { gte: from, lte: to } },
    _sum: { amountDzd: true },
  });
  const totalAdSpendDzd = adAgg._sum.amountDzd || 0;

  const estimatedNetProfitDzd =
    deliveredRevenueDzd -
    deliveredCogsDzd -
    shippedPackagingDzd -
    returnCostDzd -
    totalAdSpendDzd;

  const roas =
    totalAdSpendDzd > 0
      ? Number((deliveredRevenueDzd / totalAdSpendDzd).toFixed(2))
      : 0;

  return {
    ...operational,
    deliveredRevenueDzd,
    totalAdSpendDzd,
    estimatedNetProfitDzd,
    returnCostDzd,
    roas,
  };
}

export async function getKpis({ from: fromStr, to: toStr, compare }, userRole) {
  const isAdmin = userRole === ROLES.ADMIN;
  const { from, to } = resolveDateRange(fromStr, toStr);
  const current = await computePeriodKpis(from, to, isAdmin);

  if (compare !== "true") {
    return { period: { from, to }, current };
  }

  const durationMs = to.getTime() - from.getTime();
  const prevTo = new Date(from.getTime() - 1);
  const prevFrom = new Date(prevTo.getTime() - durationMs);
  const previous = await computePeriodKpis(prevFrom, prevTo, isAdmin);

  const delta = {};
  for (const key of Object.keys(current)) {
    delta[key] = pctDelta(current[key], previous[key]);
  }

  return {
    period: { from, to },
    previousPeriod: { from: prevFrom, to: prevTo },
    current,
    previous,
    delta,
  };
}

function getBucketKey(dateObj, granularity) {
  const d = new Date(dateObj);
  if (granularity === "week") {
    const day = d.getUTCDay();
    const diff = d.getUTCDate() - day + (day === 0 ? -6 : 1);
    d.setUTCDate(diff);
  }
  return d.toISOString().slice(0, 10);
}

export async function getFunnelChart({ from: fromStr, to: toStr, granularity }) {
  const { from, to } = resolveDateRange(fromStr, toStr);
  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: from, lte: to } },
    select: { createdAt: true, status: true },
    orderBy: { createdAt: "asc" },
  });

  const confirmedSet = new Set([
    "CONFIRMED",
    "SHIPPED",
    "IN_TRANSIT",
    "AT_DESK",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "RETURN_IN_PROGRESS",
    "RETURNED",
  ]);
  const shippedSet = new Set([
    "SHIPPED",
    "IN_TRANSIT",
    "AT_DESK",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "RETURN_IN_PROGRESS",
    "RETURNED",
  ]);

  const buckets = new Map();
  for (const o of orders) {
    const key = getBucketKey(o.createdAt, granularity);
    if (!buckets.has(key)) {
      buckets.set(key, {
        date: key,
        received: 0,
        confirmed: 0,
        shipped: 0,
        delivered: 0,
        returned: 0,
      });
    }
    const b = buckets.get(key);
    b.received++;
    if (confirmedSet.has(o.status)) b.confirmed++;
    if (shippedSet.has(o.status)) b.shipped++;
    if (o.status === "DELIVERED") b.delivered++;
    if (o.status === "RETURNED") b.returned++;
  }

  return Array.from(buckets.values());
}

export async function getActionQueue() {
  const now = new Date();
  const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
  const thirtyMinsAhead = new Date(now.getTime() + 30 * 60 * 1000);
  const seventyTwoHoursAgo = new Date(now.getTime() - 72 * 60 * 60 * 1000);

  const [
    staleNewCount,
    staleNewOrders,
    dueCallbacks,
    activeProducts,
    stuckParcels,
    pendingReturnsCount,
  ] = await Promise.all([
    prisma.order.count({
      where: { status: "NEW", createdAt: { lt: twoHoursAgo } },
    }),
    prisma.order.findMany({
      where: { status: "NEW", createdAt: { lt: twoHoursAgo } },
      select: {
        id: true,
        reference: true,
        customerName: true,
        customerPhone: true,
        wilayaCode: true,
        totalDzd: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
      take: 10,
    }),
    prisma.order.findMany({
      where: {
        status: "CALLBACK_SCHEDULED",
        callbackAt: { lte: thirtyMinsAhead },
      },
      select: {
        id: true,
        reference: true,
        customerName: true,
        customerPhone: true,
        callbackAt: true,
        totalDzd: true,
      },
      orderBy: { callbackAt: "asc" },
      take: 20,
    }),
    prisma.product.findMany({
      where: { status: "ACTIVE" },
      select: {
        id: true,
        sku: true,
        titleFr: true,
        stock: true,
        lowStockThreshold: true,
      },
    }),
    prisma.order.findMany({
      where: {
        status: { in: ["AT_DESK", "OUT_FOR_DELIVERY"] },
        updatedAt: { lt: seventyTwoHoursAgo },
      },
      select: {
        id: true,
        reference: true,
        customerName: true,
        customerPhone: true,
        status: true,
        carrierName: true,
        trackingCode: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: "asc" },
      take: 20,
    }),
    prisma.order.count({
      where: { status: "RETURNED", returnResolution: "PENDING" },
    }),
  ]);

  const lowStockProducts = activeProducts.filter(
    (p) => p.stock <= p.lowStockThreshold
  );

  return {
    staleNewOrders: {
      count: staleNewCount,
      items: staleNewOrders,
    },
    dueCallbacks,
    lowStockProducts,
    stuckParcels,
    pendingReturns: pendingReturnsCount,
  };
}

export async function getTopWilayas({ from: fromStr, to: toStr, limit }, userRole) {
  const isAdmin = userRole === ROLES.ADMIN;
  const { from, to } = resolveDateRange(fromStr, toStr);

  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: from, lte: to } },
    select: {
      wilayaCode: true,
      status: true,
      totalDzd: true,
      shippingDzd: true,
      wilaya: { select: { nameFr: true } },
    },
  });

  const map = new Map();
  for (const o of orders) {
    if (!map.has(o.wilayaCode)) {
      map.set(o.wilayaCode, {
        wilayaCode: o.wilayaCode,
        nameFr: o.wilaya.nameFr,
        totalOrders: 0,
        deliveredOrders: 0,
        returnedOrders: 0,
        deliveredRevenueDzd: 0,
      });
    }
    const row = map.get(o.wilayaCode);
    row.totalOrders++;
    if (o.status === "DELIVERED") {
      row.deliveredOrders++;
      if (isAdmin) {
        row.deliveredRevenueDzd += o.totalDzd - o.shippingDzd;
      }
    } else if (o.status === "RETURNED") {
      row.returnedOrders++;
    }
  }

  return Array.from(map.values())
    .map((r) => {
      const closed = r.deliveredOrders + r.returnedOrders;
      const item = {
        wilayaCode: r.wilayaCode,
        nameFr: r.nameFr,
        totalOrders: r.totalOrders,
        deliveredOrders: r.deliveredOrders,
        deliveryRate: closed > 0 ? Number(((r.deliveredOrders / closed) * 100).toFixed(2)) : 0,
      };
      if (isAdmin) {
        item.deliveredRevenueDzd = r.deliveredRevenueDzd;
      }
      return item;
    })
    .sort((a, b) => b.totalOrders - a.totalOrders)
    .slice(0, limit);
}
