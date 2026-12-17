import prisma from "../../config/prisma.js";
import { AppError } from "../../utils/AppError.js";

function computeReliabilityScore(customer) {
  const closed = customer.deliveredOrders + customer.returnedOrders;
  if (closed === 0) return null;
  return Number(((customer.deliveredOrders / closed) * 100).toFixed(2));
}

export async function listCustomers({
  search,
  wilayaCode,
  isBlacklisted,
  minReturns,
  page,
  limit,
}) {
  const where = {};
  if (wilayaCode) where.lastWilayaCode = wilayaCode;
  if (isBlacklisted === "true") where.isBlacklisted = true;
  if (isBlacklisted === "false") where.isBlacklisted = false;
  if (minReturns !== undefined) where.returnedOrders = { gte: minReturns };

  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: "insensitive" } },
      { phone: { contains: search, mode: "insensitive" } },
    ];
  }

  const skip = (page - 1) * limit;
  const [total, customers] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip,
      take: limit,
    }),
  ]);

  return {
    items: customers.map((c) => ({
      ...c,
      reliabilityScore: computeReliabilityScore(c),
    })),
    total,
    page,
    limit,
  };
}

export async function getCustomerById(id) {
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      orders: {
        include: {
          wilaya: { select: { code: true, nameFr: true } },
          items: {
            select: {
              productId: true,
              productTitle: true,
              quantity: true,
              unitPriceDzd: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!customer) {
    throw new AppError(404, "CUSTOMER_NOT_FOUND", "Client introuvable.");
  }

  return {
    ...customer,
    reliabilityScore: computeReliabilityScore(customer),
  };
}

export async function toggleBlacklist(id, { isBlacklisted, notes }) {
  const existing = await prisma.customer.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, "CUSTOMER_NOT_FOUND", "Client introuvable.");
  }

  return prisma.customer.update({
    where: { id },
    data: {
      isBlacklisted,
      ...(notes !== undefined ? { notes } : {}),
    },
  });
}
