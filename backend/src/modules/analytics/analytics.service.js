import prisma from "../../config/prisma.js";

function resolveDateRange(fromStr, toStr) {
  const to = toStr ? new Date(toStr) : new Date();
  if (toStr && /^\d{4}-\d{2}-\d{2}$/.test(toStr)) to.setUTCHours(23, 59, 59, 999);
  const from = fromStr
    ? new Date(fromStr)
    : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
  if (fromStr && /^\d{4}-\d{2}-\d{2}$/.test(fromStr)) from.setUTCHours(0, 0, 0, 0);
  return { from, to };
}

const CONFIRMED_SET = new Set([
  "CONFIRMED",
  "SHIPPED",
  "IN_TRANSIT",
  "AT_DESK",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "RETURN_IN_PROGRESS",
  "RETURNED",
]);

export async function getUtmAnalytics({ from: fromStr, to: toStr, groupBy }) {
  const { from, to } = resolveDateRange(fromStr, toStr);
  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: from, lte: to } },
    select: {
      utmSource: true,
      utmCampaign: true,
      utmContent: true,
      status: true,
      totalDzd: true,
      shippingDzd: true,
    },
  });

  const groups = new Map();
  for (const o of orders) {
    const key = o[groupBy] || "(direct / none)";
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        leads: 0,
        confirmed: 0,
        delivered: 0,
        returned: 0,
        deliveredRevenueDzd: 0,
      });
    }
    const g = groups.get(key);
    g.leads++;
    if (CONFIRMED_SET.has(o.status)) g.confirmed++;
    if (o.status === "DELIVERED") {
      g.delivered++;
      g.deliveredRevenueDzd += o.totalDzd - o.shippingDzd;
    } else if (o.status === "RETURNED") {
      g.returned++;
    }
  }

  return Array.from(groups.values())
    .map((g) => {
      const closed = g.delivered + g.returned;
      return {
        ...g,
        confirmationRate: g.leads > 0 ? Number(((g.confirmed / g.leads) * 100).toFixed(2)) : 0,
        deliveryRate: closed > 0 ? Number(((g.delivered / closed) * 100).toFixed(2)) : 0,
      };
    })
    .sort((a, b) => b.leads - a.leads);
}

export async function getDeliveryModeAnalytics({ from: fromStr, to: toStr }) {
  const { from, to } = resolveDateRange(fromStr, toStr);
  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: from, lte: to } },
    select: { deliveryType: true, status: true, totalDzd: true },
  });

  const totalAll = orders.length;
  const stats = {
    STOP_DESK: { total: 0, confirmed: 0, delivered: 0, returned: 0, sumTotalDzd: 0 },
    HOME: { total: 0, confirmed: 0, delivered: 0, returned: 0, sumTotalDzd: 0 },
  };

  for (const o of orders) {
    const s = stats[o.deliveryType];
    if (!s) continue;
    s.total++;
    s.sumTotalDzd += o.totalDzd;
    if (CONFIRMED_SET.has(o.status)) s.confirmed++;
    if (o.status === "DELIVERED") s.delivered++;
    if (o.status === "RETURNED") s.returned++;
  }

  return Object.entries(stats).map(([deliveryType, s]) => {
    const closed = s.delivered + s.returned;
    return {
      deliveryType,
      totalOrders: s.total,
      orderSharePercent: totalAll > 0 ? Number(((s.total / totalAll) * 100).toFixed(2)) : 0,
      confirmationRate: s.total > 0 ? Number(((s.confirmed / s.total) * 100).toFixed(2)) : 0,
      deliveryRate: closed > 0 ? Number(((s.delivered / closed) * 100).toFixed(2)) : 0,
      averageTotalDzd: s.total > 0 ? Math.round(s.sumTotalDzd / s.total) : 0,
    };
  });
}

export async function getCancelReasons({ from: fromStr, to: toStr }) {
  const { from, to } = resolveDateRange(fromStr, toStr);
  const grouped = await prisma.order.groupBy({
    by: ["cancelReason"],
    where: {
      status: "CANCELLED",
      createdAt: { gte: from, lte: to },
    },
    _count: { _all: true },
  });

  const totalCancelled = grouped.reduce((acc, g) => acc + g._count._all, 0);

  return grouped
    .map((g) => ({
      reason: g.cancelReason || "OTHER",
      count: g._count._all,
      percent: totalCancelled > 0 ? Number(((g._count._all / totalCancelled) * 100).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

export async function getStaffPerformance({ from: fromStr, to: toStr }) {
  const { from, to } = resolveDateRange(fromStr, toStr);

  const staffUsers = await prisma.user.findMany({
    where: { role: "CONFIRMATEUR" },
    select: { id: true, name: true, email: true, isActive: true },
  });

  const logs = await prisma.orderLog.findMany({
    where: {
      userId: { in: staffUsers.map((u) => u.id) },
      createdAt: { gte: from, lte: to },
    },
    select: {
      userId: true,
      orderId: true,
      action: true,
      note: true,
      order: { select: { status: true } },
    },
  });

  const byStaff = new Map(
    staffUsers.map((u) => [
      u.id,
      {
        userId: u.id,
        name: u.name,
        email: u.email,
        isActive: u.isActive,
        handledOrderIds: new Set(),
        confirmedOrderIds: new Set(),
        deliveredOrderIds: new Set(),
        returnedOrderIds: new Set(),
      },
    ])
  );

  for (const log of logs) {
    const entry = byStaff.get(log.userId);
    if (!entry) continue;
    entry.handledOrderIds.add(log.orderId);

    if (log.action === "STATUS_CHANGED" && log.note?.includes("-> CONFIRMED")) {
      entry.confirmedOrderIds.add(log.orderId);
      if (log.order.status === "DELIVERED") entry.deliveredOrderIds.add(log.orderId);
      if (log.order.status === "RETURNED") entry.returnedOrderIds.add(log.orderId);
    }
  }

  return Array.from(byStaff.values()).map((s) => {
    const handled = s.handledOrderIds.size;
    const confirmed = s.confirmedOrderIds.size;
    const closedConfirmed = s.deliveredOrderIds.size + s.returnedOrderIds.size;

    return {
      userId: s.userId,
      name: s.name,
      email: s.email,
      isActive: s.isActive,
      ordersHandled: handled,
      confirmedCount: confirmed,
      confirmationRate: handled > 0 ? Number(((confirmed / handled) * 100).toFixed(2)) : 0,
      deliveryRateOfConfirmed:
        closedConfirmed > 0
          ? Number(((s.deliveredOrderIds.size / closedConfirmed) * 100).toFixed(2))
          : 0,
    };
  });
}
