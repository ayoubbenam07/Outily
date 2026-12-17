import prisma from "../../config/prisma.js";
import { AppError } from "../../utils/AppError.js";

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

export async function getPnl({ from: fromStr, to: toStr, productId }) {
  const { from, to } = resolveDateRange(fromStr, toStr);

  const orderWhere = { createdAt: { gte: from, lte: to } };
  if (productId) {
    orderWhere.items = { some: { productId } };
  }

  const [orders, adSpendLogs, fixedExpenses, reconciledPayouts, products] = await Promise.all([
    prisma.order.findMany({
      where: orderWhere,
      include: { items: true },
    }),
    prisma.adSpendLog.findMany({
      where: {
        date: { gte: from, lte: to },
        ...(productId ? { productId } : {}),
      },
    }),
    prisma.fixedExpense.findMany({
      where: { date: { gte: from, lte: to } },
    }),
    prisma.carrierPayout.aggregate({
      where: { status: "RECONCILED" },
      _sum: { receivedDzd: true },
    }),
    prisma.product.findMany({
      select: { id: true, sku: true, titleFr: true },
    }),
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

  let grossDeliveredDzd = 0;
  let netProductRevenueDzd = 0;
  let deliveredCogsDzd = 0;
  let shippedPackagingDzd = 0;
  let totalReturnFeesDzd = 0;
  let damagedStockLossDzd = 0;

  const productStats = new Map(
    products.map((p) => [
      p.id,
      {
        productId: p.id,
        sku: p.sku,
        titleFr: p.titleFr,
        deliveredOrders: 0,
        returnedOrders: 0,
        revenueDzd: 0,
        cogsDzd: 0,
        packagingDzd: 0,
        adSpendDzd: 0,
      },
    ])
  );

  for (const o of orders) {
    if (shippedStatuses.has(o.status)) {
      for (const item of o.items) {
        if (productId && item.productId !== productId) continue;
        const pkg = item.packagingCostDzd * item.quantity;
        shippedPackagingDzd += pkg;
        const ps = productStats.get(item.productId);
        if (ps) ps.packagingDzd += pkg;
      }
    }

    if (o.status === "DELIVERED") {
      grossDeliveredDzd += o.totalDzd;
      const productRev = o.totalDzd - o.shippingDzd;
      netProductRevenueDzd += productRev;

      for (const item of o.items) {
        if (productId && item.productId !== productId) continue;
        const cogs = item.unitCostDzd * item.quantity;
        deliveredCogsDzd += cogs;
        const ps = productStats.get(item.productId);
        if (ps) {
          ps.deliveredOrders++;
          ps.revenueDzd += item.unitPriceDzd * item.quantity;
          ps.cogsDzd += cogs;
        }
      }
    } else if (o.status === "RETURNED") {
      totalReturnFeesDzd += o.returnFeeDzd;
      for (const item of o.items) {
        if (productId && item.productId !== productId) continue;
        if (o.returnResolution === "DAMAGED_LOSS") {
          damagedStockLossDzd += item.unitCostDzd * item.quantity;
        }
        const ps = productStats.get(item.productId);
        if (ps) ps.returnedOrders++;
      }
    }
  }

  let totalAdSpendDzd = 0;
  for (const log of adSpendLogs) {
    totalAdSpendDzd += log.amountDzd;
    if (log.productId && productStats.has(log.productId)) {
      productStats.get(log.productId).adSpendDzd += log.amountDzd;
    }
  }

  const totalFixedExpensesDzd = productId
    ? 0
    : fixedExpenses.reduce((acc, e) => acc + e.amountDzd, 0);

  const netProfitDzd =
    netProductRevenueDzd -
    deliveredCogsDzd -
    shippedPackagingDzd -
    totalReturnFeesDzd -
    damagedStockLossDzd -
    totalAdSpendDzd -
    totalFixedExpensesDzd;

  const netMarginPercent =
    netProductRevenueDzd > 0
      ? Number(((netProfitDzd / netProductRevenueDzd) * 100).toFixed(2))
      : 0;

  // Cash in transit: total delivered COD minus reconciled carrier payouts
  const allDeliveredAgg = await prisma.order.aggregate({
    where: { status: "DELIVERED" },
    _sum: { totalDzd: true },
  });
  const totalDeliveredEver = allDeliveredAgg._sum.totalDzd || 0;
  const totalReconciledEver = reconciledPayouts._sum.receivedDzd || 0;
  const cashInTransitDzd = Math.max(0, totalDeliveredEver - totalReconciledEver);

  const byProduct = Array.from(productStats.values())
    .filter((ps) => ps.deliveredOrders > 0 || ps.returnedOrders > 0 || ps.adSpendDzd > 0)
    .map((ps) => {
      const closed = ps.deliveredOrders + ps.returnedOrders;
      return {
        ...ps,
        deliveryRate: closed > 0 ? Number(((ps.deliveredOrders / closed) * 100).toFixed(2)) : 0,
        netProfitDzd: ps.revenueDzd - ps.cogsDzd - ps.packagingDzd - ps.adSpendDzd,
      };
    });

  return {
    period: { from, to },
    grossDeliveredDzd,
    netProductRevenueDzd,
    deliveredCogsDzd,
    shippedPackagingDzd,
    totalReturnFeesDzd,
    damagedStockLossDzd,
    totalAdSpendDzd,
    totalFixedExpensesDzd,
    netProfitDzd,
    netMarginPercent,
    cashInTransitDzd,
    byProduct,
  };
}

// ==================== AD SPEND ====================

export async function listAdSpend({ from: fromStr, to: toStr, platform, productId }) {
  const where = {};
  if (platform) where.platform = platform;
  if (productId) where.productId = productId;
  if (fromStr || toStr) {
    where.date = {};
    if (fromStr) where.date.gte = new Date(fromStr);
    if (toStr) where.date.lte = new Date(toStr);
  }

  return prisma.adSpendLog.findMany({
    where,
    include: { product: { select: { id: true, sku: true, titleFr: true } } },
    orderBy: { date: "desc" },
  });
}

export async function createAdSpend(data) {
  const amountDzd = Math.round(data.amountForeign * data.exchangeRate);
  return prisma.adSpendLog.create({
    data: {
      ...data,
      date: new Date(data.date),
      amountDzd,
    },
  });
}

export async function updateAdSpend(id, data) {
  const existing = await prisma.adSpendLog.findUnique({ where: { id } });
  if (!existing) throw new AppError(404, "NOT_FOUND", "Dépense publicitaire introuvable.");

  const amountForeign = data.amountForeign ?? existing.amountForeign;
  const exchangeRate = data.exchangeRate ?? existing.exchangeRate;
  const amountDzd = Math.round(amountForeign * exchangeRate);

  return prisma.adSpendLog.update({
    where: { id },
    data: {
      ...data,
      date: data.date ? new Date(data.date) : undefined,
      amountDzd,
    },
  });
}

export async function deleteAdSpend(id) {
  await prisma.adSpendLog.delete({ where: { id } });
  return { deleted: true, id };
}

// ==================== CARRIER PAYOUTS ====================

export async function listPayouts() {
  return prisma.carrierPayout.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function createPayout(data) {
  const periodStart = new Date(data.periodStart);
  const periodEnd = new Date(data.periodEnd);
  periodEnd.setUTCHours(23, 59, 59, 999);

  let expectedDzd = data.expectedDzd;
  if (expectedDzd === undefined) {
    const agg = await prisma.order.aggregate({
      where: {
        carrierName: data.carrierName.toUpperCase(),
        status: "DELIVERED",
        deliveredAt: { gte: periodStart, lte: periodEnd },
      },
      _sum: { totalDzd: true },
    });
    expectedDzd = agg._sum.totalDzd || 0;
  }

  return prisma.carrierPayout.create({
    data: {
      carrierName: data.carrierName.toUpperCase(),
      periodStart,
      periodEnd,
      expectedDzd,
      notes: data.notes || null,
    },
  });
}

export async function updatePayout(id, { receivedDzd, reference, paidAt, notes }) {
  const existing = await prisma.carrierPayout.findUnique({ where: { id } });
  if (!existing) throw new AppError(404, "NOT_FOUND", "Versement introuvable.");

  let status = "PENDING";
  if (receivedDzd >= existing.expectedDzd && existing.expectedDzd > 0) {
    status = "RECONCILED";
  } else if (receivedDzd > 0) {
    status = "PARTIAL";
  }

  const updated = await prisma.carrierPayout.update({
    where: { id },
    data: {
      receivedDzd,
      reference: reference ?? existing.reference,
      paidAt: paidAt ? new Date(paidAt) : receivedDzd > 0 ? new Date() : existing.paidAt,
      notes: notes ?? existing.notes,
      status,
    },
  });

  return {
    ...updated,
    discrepancyDzd: updated.receivedDzd - updated.expectedDzd,
  };
}

// ==================== FIXED EXPENSES ====================

export async function listExpenses({ from: fromStr, to: toStr, category }) {
  const where = {};
  if (category) where.category = category;
  if (fromStr || toStr) {
    where.date = {};
    if (fromStr) where.date.gte = new Date(fromStr);
    if (toStr) where.date.lte = new Date(toStr);
  }
  return prisma.fixedExpense.findMany({
    where,
    orderBy: { date: "desc" },
  });
}

export async function createExpense(data) {
  return prisma.fixedExpense.create({
    data: {
      ...data,
      date: new Date(data.date),
    },
  });
}

export async function updateExpense(id, data) {
  return prisma.fixedExpense.update({
    where: { id },
    data: {
      ...data,
      date: data.date ? new Date(data.date) : undefined,
    },
  });
}

export async function deleteExpense(id) {
  await prisma.fixedExpense.delete({ where: { id } });
  return { deleted: true, id };
}
