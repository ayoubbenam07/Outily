import prisma from "../../config/prisma.js";
import { ROLES } from "../../config/constants.js";
import { AppError } from "../../utils/AppError.js";

function maskProductForRole(product, userRole) {
  if (userRole === ROLES.ADMIN) return product;
  const { costDzd, packagingCostDzd, ...rest } = product;
  return rest;
}

export async function listProducts(userRole) {
  const [products, soldAgg] = await Promise.all([
    prisma.product.findMany({
      include: {
        bundles: { orderBy: { sortOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
    }),
  ]);

  const soldMap = new Map(soldAgg.map((s) => [s.productId, s._sum.quantity || 0]));

  return products.map((p) => ({
    ...maskProductForRole(p, userRole),
    totalUnitsSold: soldMap.get(p.id) || 0,
  }));
}

export async function getProductById(id, userRole) {
  const [product, soldAgg] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        bundles: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.orderItem.aggregate({
      where: { productId: id },
      _sum: { quantity: true },
    }),
  ]);

  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Produit introuvable.");
  }

  return {
    ...maskProductForRole(product, userRole),
    totalUnitsSold: soldAgg._sum.quantity || 0,
  };
}

export async function createProduct(data) {
  const { bundles, ...productData } = data;
  return prisma.product.create({
    data: {
      ...productData,
      bundles: bundles.length
        ? {
            create: bundles.map(({ id: _id, ...b }) => b),
          }
        : undefined,
    },
    include: {
      bundles: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function updateProduct(id, data) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Produit introuvable.");
  }

  const { bundles, ...productData } = data;

  return prisma.$transaction(async (tx) => {
    if (bundles !== undefined) {
      await tx.productBundle.deleteMany({ where: { productId: id } });
      if (bundles.length > 0) {
        await tx.productBundle.createMany({
          data: bundles.map(({ id: _id, ...b }) => ({
            ...b,
            productId: id,
          })),
        });
      }
    }

    return tx.product.update({
      where: { id },
      data: productData,
      include: {
        bundles: { orderBy: { sortOrder: "asc" } },
      },
    });
  });
}

export async function adjustProductStock(id, { mode, quantity }) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Produit introuvable.");
  }

  let newStock = product.stock;
  if (mode === "SET") newStock = quantity;
  else if (mode === "INCREMENT") newStock = product.stock + quantity;
  else if (mode === "DECREMENT") newStock = product.stock - quantity;

  if (newStock < 0) {
    throw new AppError(400, "INVALID_STOCK", "Le stock ne peut pas être négatif.");
  }

  let nextStatus = product.status;
  if (newStock === 0 && product.status === "ACTIVE") {
    nextStatus = "OUT_OF_STOCK";
  } else if (newStock > 0 && product.status === "OUT_OF_STOCK") {
    nextStatus = "ACTIVE";
  }

  return prisma.product.update({
    where: { id },
    data: { stock: newStock, status: nextStatus },
  });
}

export async function deleteOrArchiveProduct(id) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { _count: { select: { orderItems: true } } },
  });

  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Produit introuvable.");
  }

  if (product._count.orderItems > 0) {
    const archived = await prisma.product.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });
    return { action: "ARCHIVED", product: archived };
  }

  await prisma.product.delete({ where: { id } });
  return { action: "DELETED", id };
}
