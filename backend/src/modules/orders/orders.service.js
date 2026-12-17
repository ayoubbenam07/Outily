import prisma from "../../config/prisma.js";
import {
  CALL_ATTEMPT_STATUSES,
  ORDER_STATUS_TRANSITIONS,
  ROLES,
} from "../../config/constants.js";
import { AppError } from "../../utils/AppError.js";
import {
  normalizeAlgerianPhone,
  toInternationalAlgerianPhone,
} from "../../utils/phoneNormalizer.js";
import { createCodOrder } from "../store/store.service.js";

function buildOrderWhere(filters, includeStatus = true) {
  const where = {};

  if (includeStatus && filters.status) {
    if (filters.status === "ATTEMPTS") {
      where.status = {
        in: ["ATTEMPT_1", "ATTEMPT_2", "ATTEMPT_3", "CALLBACK_SCHEDULED"],
      };
    } else {
      where.status = filters.status;
    }
  }

  if (filters.wilayaCode) where.wilayaCode = filters.wilayaCode;
  if (filters.deliveryType) where.deliveryType = filters.deliveryType;
  if (filters.utmCampaign) where.utmCampaign = filters.utmCampaign;
  if (filters.isDuplicate24h === "true") where.isDuplicate24h = true;
  if (filters.isDuplicate24h === "false") where.isDuplicate24h = false;
  if (filters.isSuspectBlacklist === "true") where.isSuspectBlacklist = true;
  if (filters.isSuspectBlacklist === "false") where.isSuspectBlacklist = false;

  if (filters.productId) {
    where.items = { some: { productId: filters.productId } };
  }

  if (filters.from || filters.to) {
    where.createdAt = {};
    if (filters.from) {
      const f = new Date(filters.from);
      if (/^\d{4}-\d{2}-\d{2}$/.test(filters.from)) f.setUTCHours(0, 0, 0, 0);
      where.createdAt.gte = f;
    }
    if (filters.to) {
      const t = new Date(filters.to);
      if (/^\d{4}-\d{2}-\d{2}$/.test(filters.to)) t.setUTCHours(23, 59, 59, 999);
      where.createdAt.lte = t;
    }
  }

  if (filters.search) {
    where.OR = [
      { reference: { contains: filters.search, mode: "insensitive" } },
      { customerPhone: { contains: filters.search, mode: "insensitive" } },
      { customerName: { contains: filters.search, mode: "insensitive" } },
      { trackingCode: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  return where;
}

function maskOrderItemsForRole(items, userRole) {
  if (userRole === ROLES.ADMIN) return items;
  return items.map(({ unitCostDzd, packagingCostDzd, ...rest }) => rest);
}

export async function listOrders(filters, userRole) {
  const where = buildOrderWhere(filters, true);
  const baseWhere = buildOrderWhere(filters, false);
  const skip = (filters.page - 1) * filters.limit;

  const [total, orders, groupedCounts] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: {
        wilaya: { select: { code: true, nameFr: true, nameAr: true } },
        customer: {
          select: {
            totalOrders: true,
            deliveredOrders: true,
            returnedOrders: true,
            isBlacklisted: true,
          },
        },
        items: {
          select: {
            id: true,
            productId: true,
            bundleId: true,
            productTitle: true,
            quantity: true,
            unitPriceDzd: true,
            unitCostDzd: true,
            packagingCostDzd: true,
          },
        },
        assignedTo: { select: { id: true, name: true } },
      },
      orderBy: { [filters.sortBy]: filters.sortOrder },
      skip,
      take: filters.limit,
    }),
    prisma.order.groupBy({
      by: ["status"],
      where: baseWhere,
      _count: { _all: true },
    }),
  ]);

  const countMap = Object.fromEntries(groupedCounts.map((g) => [g.status, g._count._all]));
  const totalAll = groupedCounts.reduce((acc, g) => acc + g._count._all, 0);

  const statusCounts = {
    ALL: totalAll,
    NEW: countMap.NEW || 0,
    ATTEMPTS:
      (countMap.ATTEMPT_1 || 0) +
      (countMap.ATTEMPT_2 || 0) +
      (countMap.ATTEMPT_3 || 0) +
      (countMap.CALLBACK_SCHEDULED || 0),
    CONFIRMED: countMap.CONFIRMED || 0,
    SHIPPED:
      (countMap.SHIPPED || 0) +
      (countMap.IN_TRANSIT || 0) +
      (countMap.AT_DESK || 0) +
      (countMap.OUT_FOR_DELIVERY || 0),
    DELIVERED: countMap.DELIVERED || 0,
    RETURNED: (countMap.RETURNED || 0) + (countMap.RETURN_IN_PROGRESS || 0),
    CANCELLED: countMap.CANCELLED || 0,
  };

  const formatted = orders.map((o) => ({
    ...o,
    items: maskOrderItemsForRole(o.items, userRole),
    customerRisk: {
      previousOrders: Math.max(0, o.customer.totalOrders - 1),
      previousReturns: o.customer.returnedOrders,
      isBlacklisted: o.customer.isBlacklisted,
    },
  }));

  return {
    orders: formatted,
    statusCounts,
    total,
    page: filters.page,
    limit: filters.limit,
  };
}

export async function getOrderDetails(id, userRole) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      wilaya: true,
      assignedTo: { select: { id: true, name: true, email: true } },
      items: true,
      logs: {
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { id: true, name: true, role: true } },
        },
      },
      customer: {
        include: {
          orders: {
            where: { id: { not: id } },
            select: {
              id: true,
              reference: true,
              status: true,
              totalDzd: true,
              createdAt: true,
            },
            orderBy: { createdAt: "desc" },
            take: 5,
          },
        },
      },
    },
  });

  if (!order) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Commande introuvable.");
  }

  const closed = order.customer.deliveredOrders + order.customer.returnedOrders;
  const reliabilityScore =
    closed > 0 ? Math.round((order.customer.deliveredOrders / closed) * 100) : null;

  const intlPhone = toInternationalAlgerianPhone(order.customerPhone);
  const itemsText = order.items.map((i) => `${i.quantity}x ${i.productTitle}`).join(", ");
  const deliveryLabel =
    order.deliveryType === "STOP_DESK" ? "Stop Desk (Bureau)" : "À domicile";
  const waMessage = `Salam ${order.customerName}, c'est Outily ! Nous confirmons votre commande ${order.reference} (${itemsText}) vers ${order.wilaya.nameFr} (${order.commune}) en livraison ${deliveryLabel} pour un total de ${order.totalDzd} DA. Confirmez-vous ?`;
  const whatsappUrl = `https://wa.me/${intlPhone}?text=${encodeURIComponent(waMessage)}`;

  return {
    ...order,
    items: maskOrderItemsForRole(order.items, userRole),
    customer: {
      ...order.customer,
      reliabilityScore,
    },
    whatsappUrl,
  };
}

export async function createManualOrder(payload, userId) {
  const order = await createCodOrder(
    {
      ...payload,
      utmSource: "MANUAL",
    },
    {
      createdByUserId: userId,
      discountDzd: payload.discountDzd || 0,
      allowDraftProducts: true,
    }
  );

  if (payload.internalNotes) {
    await prisma.order.update({
      where: { id: order.id },
      data: { internalNotes: payload.internalNotes, assignedToUserId: userId },
    });
  }

  return order;
}

export async function updateOrder(id, data, userId, userRole) {
  const updated = await prisma.$transaction(async (tx) => {
    const existing = await tx.order.findUnique({
      where: { id },
      include: { items: true, wilaya: true },
    });

    if (!existing) {
      throw new AppError(404, "ORDER_NOT_FOUND", "Commande introuvable.");
    }

    if (["SHIPPED", "IN_TRANSIT", "AT_DESK", "OUT_FOR_DELIVERY", "DELIVERED", "RETURNED"].includes(existing.status)) {
      throw new AppError(
        409,
        "ORDER_LOCKED",
        "Impossible de modifier une commande déjà expédiée ou clôturée."
      );
    }

    const diffs = [];
    const updateData = {};

    if (data.customerName !== undefined && data.customerName !== existing.customerName) {
      diffs.push(`Nom: ${existing.customerName} -> ${data.customerName}`);
      updateData.customerName = data.customerName;
    }

    if (data.customerPhone !== undefined) {
      const normalizedPhone = normalizeAlgerianPhone(data.customerPhone);
      if (normalizedPhone !== existing.customerPhone) {
        diffs.push(`Tél: ${existing.customerPhone} -> ${normalizedPhone}`);
        updateData.customerPhone = normalizedPhone;
      }
    }

    const targetWilayaCode = data.wilayaCode ?? existing.wilayaCode;
    let targetWilaya = existing.wilaya;
    if (data.wilayaCode !== undefined && data.wilayaCode !== existing.wilayaCode) {
      targetWilaya = await tx.wilayaRate.findUnique({ where: { code: data.wilayaCode } });
      if (!targetWilaya || !targetWilaya.isActive) {
        throw new AppError(400, "INVALID_WILAYA", "Wilaya invalide ou inactive.");
      }
      diffs.push(`Wilaya: ${existing.wilayaCode} -> ${data.wilayaCode}`);
      updateData.wilayaCode = data.wilayaCode;
    }

    if (data.commune !== undefined && data.commune !== existing.commune) {
      diffs.push(`Commune: ${existing.commune} -> ${data.commune}`);
      updateData.commune = data.commune;
    }

    if (data.address !== undefined && data.address !== existing.address) {
      updateData.address = data.address;
    }

    const targetDeliveryType = data.deliveryType ?? existing.deliveryType;
    if (data.deliveryType !== undefined && data.deliveryType !== existing.deliveryType) {
      diffs.push(`Livraison: ${existing.deliveryType} -> ${data.deliveryType}`);
      updateData.deliveryType = data.deliveryType;
    }

    if (data.internalNotes !== undefined) {
      updateData.internalNotes = data.internalNotes;
    }

    let subtotalDzd = existing.subtotalDzd;
    let freeStopDesk = false;
    let freeHome = false;

    if (data.items) {
      const productIds = [...new Set(data.items.map((i) => i.productId))];
      const products = await tx.product.findMany({
        where: { id: { in: productIds } },
        include: { bundles: true },
      });
      const productMap = new Map(products.map((p) => [p.id, p]));

      subtotalDzd = 0;
      const newItemsData = [];

      for (const item of data.items) {
        const product = productMap.get(item.productId);
        if (!product) {
          throw new AppError(404, "PRODUCT_NOT_FOUND", `Produit introuvable (${item.productId}).`);
        }

        if (item.bundleId) {
          const bundle = product.bundles.find((b) => b.id === item.bundleId);
          if (!bundle) {
            throw new AppError(400, "INVALID_BUNDLE", `Pack invalide pour ${product.titleFr}.`);
          }
          subtotalDzd += bundle.priceDzd * item.quantity;
          if (bundle.freeStopDesk) freeStopDesk = true;
          if (bundle.freeHome) freeHome = true;

          newItemsData.push({
            productId: product.id,
            bundleId: bundle.id,
            productTitle: `${product.titleFr} (${bundle.labelFr})`,
            quantity: bundle.quantity * item.quantity,
            unitPriceDzd: Math.round(bundle.priceDzd / bundle.quantity),
            unitCostDzd: product.costDzd,
            packagingCostDzd: product.packagingCostDzd,
          });
        } else {
          subtotalDzd += product.priceDzd * item.quantity;
          newItemsData.push({
            productId: product.id,
            bundleId: null,
            productTitle: product.titleFr,
            quantity: item.quantity,
            unitPriceDzd: product.priceDzd,
            unitCostDzd: product.costDzd,
            packagingCostDzd: product.packagingCostDzd,
          });
        }
      }

      await tx.orderItem.deleteMany({ where: { orderId: id } });
      await tx.orderItem.createMany({
        data: newItemsData.map((ni) => ({ ...ni, orderId: id })),
      });
      diffs.push(`Articles mis à jour (nouveau sous-total: ${subtotalDzd} DA)`);
    } else {
      // Check existing bundle free-shipping flags
      const bundleIds = existing.items.map((i) => i.bundleId).filter(Boolean);
      if (bundleIds.length > 0) {
        const bundles = await tx.productBundle.findMany({
          where: { id: { in: bundleIds } },
        });
        freeStopDesk = bundles.some((b) => b.freeStopDesk);
        freeHome = bundles.some((b) => b.freeHome);
      }
    }

    let shippingDzd =
      targetDeliveryType === "STOP_DESK"
        ? targetWilaya.stopDeskPriceDzd
        : targetWilaya.homePriceDzd;

    if (targetDeliveryType === "STOP_DESK" && freeStopDesk) shippingDzd = 0;
    if (targetDeliveryType === "HOME" && freeHome) shippingDzd = 0;

    const discountDzd = data.discountDzd ?? existing.discountDzd;
    if (data.discountDzd !== undefined && data.discountDzd !== existing.discountDzd) {
      diffs.push(`Remise: ${existing.discountDzd} -> ${data.discountDzd}`);
    }

    const totalDzd = Math.max(0, subtotalDzd + shippingDzd - discountDzd);

    updateData.subtotalDzd = subtotalDzd;
    updateData.shippingDzd = shippingDzd;
    updateData.discountDzd = discountDzd;
    updateData.totalDzd = totalDzd;

    const saved = await tx.order.update({
      where: { id },
      data: updateData,
      include: { items: true, wilaya: true },
    });

    await tx.orderLog.create({
      data: {
        orderId: id,
        userId,
        action: "EDITED",
        note: diffs.length > 0 ? diffs.join(" | ") : "Mise à jour de la commande",
      },
    });

    return saved;
  });

  return {
    ...updated,
    items: maskOrderItemsForRole(updated.items, userRole),
  };
}

export async function updateOrderStatus(id, { status, cancelReason, callbackAt, note }, userId) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id } });
    if (!order) {
      throw new AppError(404, "ORDER_NOT_FOUND", "Commande introuvable.");
    }

    const allowedNext = ORDER_STATUS_TRANSITIONS[order.status] || [];
    if (!allowedNext.includes(status)) {
      throw new AppError(
        400,
        "INVALID_STATUS_TRANSITION",
        `Transition interdite de ${order.status} vers ${status}.`
      );
    }

    if (status === "CANCELLED" && !cancelReason) {
      throw new AppError(
        400,
        "CANCEL_REASON_REQUIRED",
        "Un motif d'annulation (cancelReason) est requis."
      );
    }

    if (status === "CALLBACK_SCHEDULED" && !callbackAt) {
      throw new AppError(
        400,
        "CALLBACK_DATE_REQUIRED",
        "La date de rappel (callbackAt) est requise."
      );
    }

    const data = {
      status,
      assignedToUserId: order.assignedToUserId || userId,
    };

    if (CALL_ATTEMPT_STATUSES.includes(status)) {
      data.callAttempts = order.callAttempts + 1;
    }

    if (status === "CANCELLED") {
      data.cancelReason = cancelReason;
    } else {
      data.cancelReason = null;
    }

    if (status === "CALLBACK_SCHEDULED") {
      data.callbackAt = new Date(callbackAt);
    }

    const updated = await tx.order.update({
      where: { id },
      data,
    });

    const logAction = CALL_ATTEMPT_STATUSES.includes(status) ? "CALL_ATTEMPT" : "STATUS_CHANGED";
    const logNote = [
      `${order.status} -> ${status}`,
      cancelReason ? `Motif: ${cancelReason}` : null,
      note || null,
    ]
      .filter(Boolean)
      .join(" | ");

    await tx.orderLog.create({
      data: {
        orderId: id,
        userId,
        action: logAction,
        note: logNote,
      },
    });

    return updated;
  });
}

export async function addOrderNote(id, note, userId) {
  const order = await prisma.order.findUnique({ where: { id }, select: { id: true } });
  if (!order) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Commande introuvable.");
  }

  return prisma.orderLog.create({
    data: {
      orderId: id,
      userId,
      action: "CALL_NOTE",
      note,
    },
    include: {
      user: { select: { id: true, name: true, role: true } },
    },
  });
}

export async function bulkUpdateStatus({ orderIds, status, cancelReason, note }, userId) {
  const succeeded = [];
  const failed = [];

  for (const orderId of orderIds) {
    try {
      await updateOrderStatus(orderId, { status, cancelReason, note }, userId);
      succeeded.push(orderId);
    } catch (err) {
      failed.push({ id: orderId, reason: err.message });
    }
  }

  return { succeeded, failed };
}

function escapeCsv(val) {
  if (val === null || val === undefined) return "";
  const str = String(val);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportOrdersCsv(filters) {
  const where = buildOrderWhere(filters, true);
  const orders = await prisma.order.findMany({
    where,
    include: {
      wilaya: { select: { nameFr: true } },
      items: { select: { productTitle: true, quantity: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 5000,
  });

  const headers = [
    "Reference",
    "Date",
    "Client",
    "Telephone",
    "Wilaya",
    "Commune",
    "Livraison",
    "Articles",
    "Sous-total DZD",
    "Livraison DZD",
    "Total DZD",
    "Statut",
    "Transporteur",
    "Tracking",
    "UTM Campaign",
  ];

  const rows = orders.map((o) => [
    o.reference,
    o.createdAt.toISOString(),
    o.customerName,
    o.customerPhone,
    `${o.wilayaCode} - ${o.wilaya.nameFr}`,
    o.commune,
    o.deliveryType,
    o.items.map((i) => `${i.quantity}x ${i.productTitle}`).join("; "),
    o.subtotalDzd,
    o.shippingDzd,
    o.totalDzd,
    o.status,
    o.carrierName || "",
    o.trackingCode || "",
    o.utmCampaign || "",
  ]);

  const csvLines = [
    headers.map(escapeCsv).join(","),
    ...rows.map((r) => r.map(escapeCsv).join(",")),
  ];

  // UTF-8 BOM for Excel compatibility
  return "\uFEFF" + csvLines.join("\r\n");
}
