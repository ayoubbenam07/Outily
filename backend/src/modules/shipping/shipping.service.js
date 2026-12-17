import prisma from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { ROLES } from "../../config/constants.js";
import { AppError } from "../../utils/AppError.js";
import { getCarrierAdapter } from "../../adapters/CarrierAdapter.js";

export async function listReadyToShip({ wilayaCode }) {
  const where = {
    status: "CONFIRMED",
    trackingCode: null,
  };
  if (wilayaCode) where.wilayaCode = wilayaCode;

  return prisma.order.findMany({
    where,
    include: {
      wilaya: { select: { code: true, nameFr: true, nameAr: true } },
      items: {
        select: {
          id: true,
          productId: true,
          productTitle: true,
          quantity: true,
        },
      },
    },
    orderBy: [{ wilayaCode: "asc" }, { createdAt: "asc" }],
  });
}

export async function pushOrdersToCarrier({ orderIds, carrierName }, userId) {
  const adapter = getCarrierAdapter(carrierName);

  const orders = await prisma.order.findMany({
    where: { id: { in: orderIds } },
    include: {
      wilaya: true,
      items: true,
    },
  });

  if (orders.length !== orderIds.length) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Une ou plusieurs commandes sont introuvables.");
  }

  for (const order of orders) {
    if (order.status !== "CONFIRMED") {
      throw new AppError(
        409,
        "ORDER_NOT_CONFIRMED",
        `La commande ${order.reference} n'est pas au statut CONFIRMED (actuel: ${order.status}).`
      );
    }
    if (order.trackingCode) {
      throw new AppError(
        409,
        "ALREADY_PUSHED",
        `La commande ${order.reference} a déjà un numéro de suivi (${order.trackingCode}).`
      );
    }
  }

  // Aggregate total required stock per product across the batch
  const requiredByProduct = new Map();
  for (const order of orders) {
    for (const item of order.items) {
      requiredByProduct.set(
        item.productId,
        (requiredByProduct.get(item.productId) || 0) + item.quantity
      );
    }
  }

  return prisma.$transaction(async (tx) => {
    // 1. Check & deduct stock atomically
    for (const [productId, qtyNeeded] of requiredByProduct.entries()) {
      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!product || product.stock < qtyNeeded) {
        throw new AppError(
          409,
          "INSUFFICIENT_STOCK",
          `Stock insuffisant pour "${product?.titleFr || productId}" (disponible: ${product?.stock ?? 0}, requis: ${qtyNeeded}).`
        );
      }

      const newStock = product.stock - qtyNeeded;
      await tx.product.update({
        where: { id: productId },
        data: {
          stock: newStock,
          status: newStock === 0 && product.status === "ACTIVE" ? "OUT_OF_STOCK" : product.status,
        },
      });
    }

    // 2. Push parcels via CarrierAdapter & update orders
    const pushed = [];
    const now = new Date();

    for (const order of orders) {
      const carrierResult = await adapter.createParcel(order);

      const updated = await tx.order.update({
        where: { id: order.id },
        data: {
          carrierName: adapter.name,
          trackingCode: carrierResult.trackingCode,
          carrierStatus: carrierResult.carrierStatus,
          status: "SHIPPED",
          shippedAt: now,
        },
      });

      await tx.orderLog.create({
        data: {
          orderId: order.id,
          userId,
          action: "CARRIER_PUSH",
          note: `Expédié via ${adapter.name} (${carrierResult.trackingCode})`,
        },
      });

      pushed.push({
        orderId: updated.id,
        reference: updated.reference,
        carrierName: updated.carrierName,
        trackingCode: updated.trackingCode,
        labelUrl: carrierResult.labelUrl,
      });
    }

    return pushed;
  });
}

export async function generateLabels({ orderIds }) {
  const orders = await prisma.order.findMany({
    where: { id: { in: orderIds } },
    include: {
      wilaya: { select: { nameFr: true } },
      items: { select: { productTitle: true, quantity: true } },
    },
  });

  if (orders.length === 0) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Aucune commande trouvée.");
  }

  const groupedByCarrier = new Map();
  for (const order of orders) {
    const carrier = order.carrierName || "YALIDINE";
    if (!groupedByCarrier.has(carrier)) groupedByCarrier.set(carrier, []);
    groupedByCarrier.get(carrier).push(order);
  }

  const batches = [];
  for (const [carrier, batchOrders] of groupedByCarrier.entries()) {
    const adapter = getCarrierAdapter(carrier);
    batches.push(adapter.buildLabelPayload(batchOrders));
  }

  return batches;
}

export async function handleCarrierWebhook(carrierParam, body, signatureHeader) {
  const expectedSecret = env.CARRIER_WEBHOOK_SECRET;
  if (!signatureHeader || signatureHeader !== expectedSecret) {
    throw new AppError(401, "INVALID_WEBHOOK_SIGNATURE", "Signature webhook invalide.");
  }

  const adapter = getCarrierAdapter(carrierParam);
  const mappedStatus = adapter.mapStatus(body.status);

  if (!mappedStatus) {
    return { ignored: true, reason: `Statut transporteur non mappé: ${body.status}` };
  }

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: body.trackingCode
        ? { trackingCode: body.trackingCode }
        : { reference: body.reference },
      include: { wilaya: true },
    });

    if (!order) {
      throw new AppError(404, "ORDER_NOT_FOUND", "Commande introuvable pour ce webhook.");
    }

    const updateData = {
      carrierStatus: body.status,
      status: mappedStatus,
    };

    // Idempotent customer counter updates
    if (mappedStatus === "DELIVERED" && order.status !== "DELIVERED") {
      updateData.deliveredAt = new Date();
      await tx.customer.update({
        where: { id: order.customerId },
        data: {
          deliveredOrders: { increment: 1 },
          totalSpentDzd: { increment: order.totalDzd },
        },
      });
    } else if (mappedStatus === "RETURNED" && order.status !== "RETURNED") {
      updateData.returnFeeDzd = order.wilaya.returnFeeDzd;
      updateData.returnResolution = "PENDING";
      await tx.customer.update({
        where: { id: order.customerId },
        data: {
          returnedOrders: { increment: 1 },
        },
      });
    }

    const updated = await tx.order.update({
      where: { id: order.id },
      data: updateData,
    });

    await tx.orderLog.create({
      data: {
        orderId: order.id,
        action: "CARRIER_WEBHOOK",
        note: `[${adapter.name}] ${body.status} -> ${mappedStatus}`,
      },
    });

    return {
      orderId: updated.id,
      reference: updated.reference,
      status: updated.status,
      carrierStatus: updated.carrierStatus,
    };
  });
}

export async function listReturns({ resolution }) {
  const where = { status: "RETURNED" };
  if (resolution) where.returnResolution = resolution;

  return prisma.order.findMany({
    where,
    include: {
      wilaya: { select: { code: true, nameFr: true } },
      items: {
        select: {
          id: true,
          productId: true,
          productTitle: true,
          quantity: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function resolveReturn(orderId, { resolution, note }, user) {
  if (resolution === "DAMAGED_LOSS" && user.role !== ROLES.ADMIN) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "Seul un ADMIN peut déclarer une perte pour colis endommagé (DAMAGED_LOSS)."
    );
  }

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new AppError(404, "ORDER_NOT_FOUND", "Commande introuvable.");
    }

    if (order.status !== "RETURNED") {
      throw new AppError(
        409,
        "NOT_RETURNED",
        `La commande ${order.reference} n'est pas au statut RETURNED.`
      );
    }

    if (order.returnResolution !== "PENDING") {
      throw new AppError(
        409,
        "ALREADY_RESOLVED",
        `Ce retour a déjà été résolu (${order.returnResolution}).`
      );
    }

    if (resolution === "RESTOCKED") {
      for (const item of order.items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });
        if (product) {
          const newStock = product.stock + item.quantity;
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: newStock,
              status: product.status === "OUT_OF_STOCK" && newStock > 0 ? "ACTIVE" : product.status,
            },
          });
        }
      }
    }

    const updated = await tx.order.update({
      where: { id: orderId },
      data: { returnResolution: resolution },
    });

    await tx.orderLog.create({
      data: {
        orderId,
        userId: user.id,
        action: "RETURN_RESOLVED",
        note: `Résolution retour: ${resolution}${note ? ` | ${note}` : ""}`,
      },
    });

    return updated;
  });
}
