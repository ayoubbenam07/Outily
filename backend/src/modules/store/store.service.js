import prisma from "../../config/prisma.js";
import { PUBLIC_SETTING_KEYS } from "../../config/constants.js";
import { AppError } from "../../utils/AppError.js";
import { normalizeAlgerianPhone } from "../../utils/phoneNormalizer.js";
import { nextOrderReference } from "../../utils/orderReference.js";
import { sendMetaCapiPurchaseEvent } from "../../utils/metaCapi.js";

const PUBLIC_PRODUCT_SELECT = {
  id: true,
  slug: true,
  sku: true,
  titleFr: true,
  titleAr: true,
  category: true,
  useCases: true,
  descriptionFr: true,
  descriptionAr: true,
  priceDzd: true,
  compareAtDzd: true,
  stock: true,
  status: true,
  adFocusMode: true,
  imagesJson: true,
  specsJson: true,
  boxContentsJson: true,
  faqJson: true,
  rating: true,
  reviewCount: true,
  createdAt: true,
  bundles: {
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      labelFr: true,
      labelAr: true,
      quantity: true,
      priceDzd: true,
      freeStopDesk: true,
      freeHome: true,
      isPopular: true,
      sortOrder: true,
    },
  },
};

function toPublicProductSummary(p) {
  const images = Array.isArray(p.imagesJson) ? p.imagesJson : [];
  const primaryImage = images[0] || null;
  return {
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    titleFr: p.titleFr,
    titleAr: p.titleAr,
    category: p.category,
    useCases: p.useCases,
    priceDzd: p.priceDzd,
    compareAtDzd: p.compareAtDzd,
    inStock: p.stock > 0,
    adFocusMode: p.adFocusMode,
    primaryImage,
    rating: p.rating,
    reviewCount: p.reviewCount,
    bundles: p.bundles,
  };
}

export async function listPublicProducts({ category, useCase, search, sort, page, limit }) {
  const where = { status: "ACTIVE" };

  if (category) {
    where.category = category;
  }
  if (useCase) {
    where.useCases = { has: useCase };
  }
  if (search) {
    where.OR = [
      { titleFr: { contains: search, mode: "insensitive" } },
      { titleAr: { contains: search, mode: "insensitive" } },
      { descriptionFr: { contains: search, mode: "insensitive" } },
    ];
  }

  let orderBy = { reviewCount: "desc" };
  if (sort === "price_asc") orderBy = { priceDzd: "asc" };
  else if (sort === "price_desc") orderBy = { priceDzd: "desc" };
  else if (sort === "newest") orderBy = { createdAt: "desc" };

  const skip = (page - 1) * limit;

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      select: PUBLIC_PRODUCT_SELECT,
      orderBy,
      skip,
      take: limit,
    }),
  ]);

  return {
    items: products.map(toPublicProductSummary),
    total,
    page,
    limit,
  };
}

export async function getPublicProductBySlug(slug) {
  const product = await prisma.product.findFirst({
    where: { slug, status: "ACTIVE" },
    select: PUBLIC_PRODUCT_SELECT,
  });

  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Produit introuvable.");
  }

  return {
    id: product.id,
    slug: product.slug,
    sku: product.sku,
    titleFr: product.titleFr,
    titleAr: product.titleAr,
    category: product.category,
    useCases: product.useCases,
    descriptionFr: product.descriptionFr,
    descriptionAr: product.descriptionAr,
    priceDzd: product.priceDzd,
    compareAtDzd: product.compareAtDzd,
    inStock: product.stock > 0,
    adFocusMode: product.adFocusMode,
    imagesJson: product.imagesJson,
    specsJson: product.specsJson,
    boxContentsJson: product.boxContentsJson,
    faqJson: product.faqJson,
    rating: product.rating,
    reviewCount: product.reviewCount,
    bundles: product.bundles,
  };
}

export async function listPublicWilayas() {
  return prisma.wilayaRate.findMany({
    where: { isActive: true },
    select: {
      code: true,
      nameFr: true,
      nameAr: true,
      homePriceDzd: true,
      stopDeskPriceDzd: true,
      deliveryDays: true,
      communesJson: true,
    },
    orderBy: { code: "asc" },
  });
}

/**
 * Shared server-side order creation logic used by both Public Storefront & Manual Staff Order creation.
 */
export async function createCodOrder(
  payload,
  {
    ipAddress = null,
    userAgent = null,
    createdByUserId = null,
    discountDzd = 0,
    allowDraftProducts = false,
  } = {}
) {
  const normalizedPhone = normalizeAlgerianPhone(payload.customerPhone);

  const created = await prisma.$transaction(async (tx) => {
    // 1. Validate active wilaya
    const wilaya = await tx.wilayaRate.findUnique({
      where: { code: payload.wilayaCode },
    });

    if (!wilaya || !wilaya.isActive) {
      throw new AppError(400, "INVALID_WILAYA", "Wilaya invalide ou non desservie actuellement.");
    }

    // 2. Fetch requested products & bundles
    const productIds = [...new Set(payload.items.map((i) => i.productId))];
    const products = await tx.product.findMany({
      where: { id: { in: productIds } },
      include: { bundles: true },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    let subtotalDzd = 0;
    let freeStopDesk = false;
    let freeHome = false;
    const orderItemsData = [];

    for (const item of payload.items) {
      const product = productMap.get(item.productId);
      if (!product) {
        throw new AppError(404, "PRODUCT_NOT_FOUND", `Produit introuvable (${item.productId}).`);
      }
      if (!allowDraftProducts && product.status !== "ACTIVE") {
        throw new AppError(400, "PRODUCT_UNAVAILABLE", `Le produit "${product.titleFr}" n'est plus disponible.`);
      }

      if (item.bundleId) {
        const bundle = product.bundles.find((b) => b.id === item.bundleId);
        if (!bundle) {
          throw new AppError(400, "INVALID_BUNDLE", `Pack invalide pour "${product.titleFr}".`);
        }
        const totalUnits = bundle.quantity * item.quantity;
        const lineSubtotal = bundle.priceDzd * item.quantity;
        subtotalDzd += lineSubtotal;

        if (bundle.freeStopDesk) freeStopDesk = true;
        if (bundle.freeHome) freeHome = true;

        orderItemsData.push({
          productId: product.id,
          bundleId: bundle.id,
          productTitle: `${product.titleFr} (${bundle.labelFr})`,
          quantity: totalUnits,
          unitPriceDzd: Math.round(bundle.priceDzd / bundle.quantity),
          unitCostDzd: product.costDzd,
          packagingCostDzd: product.packagingCostDzd,
        });
      } else {
        const lineSubtotal = product.priceDzd * item.quantity;
        subtotalDzd += lineSubtotal;

        orderItemsData.push({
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

    // 3. Compute shipping
    let shippingDzd =
      payload.deliveryType === "STOP_DESK" ? wilaya.stopDeskPriceDzd : wilaya.homePriceDzd;

    if (payload.deliveryType === "STOP_DESK" && freeStopDesk) {
      shippingDzd = 0;
    } else if (payload.deliveryType === "HOME" && freeHome) {
      shippingDzd = 0;
    }

    const appliedDiscount = Math.max(0, Math.min(discountDzd, subtotalDzd + shippingDzd));
    const totalDzd = Math.max(0, subtotalDzd + shippingDzd - appliedDiscount);

    // 4. Check 24h duplicate order for same phone
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentOrder = await tx.order.findFirst({
      where: {
        customerPhone: normalizedPhone,
        createdAt: { gte: twentyFourHoursAgo },
      },
      select: { id: true },
    });
    const isDuplicate24h = Boolean(recentOrder);

    // 5. Upsert Customer
    const customer = await tx.customer.upsert({
      where: { phone: normalizedPhone },
      update: {
        fullName: payload.customerName,
        lastWilayaCode: wilaya.code,
        totalOrders: { increment: 1 },
      },
      create: {
        phone: normalizedPhone,
        fullName: payload.customerName,
        lastWilayaCode: wilaya.code,
        totalOrders: 1,
      },
    });

    // 6. Generate atomic sequential reference
    const reference = await nextOrderReference(tx);

    // 7. Create Order + OrderItems + initial OrderLog
    const order = await tx.order.create({
      data: {
        reference,
        customerId: customer.id,
        customerName: payload.customerName,
        customerPhone: normalizedPhone,
        wilayaCode: wilaya.code,
        commune: payload.commune,
        address: payload.address || null,
        deliveryType: payload.deliveryType,
        subtotalDzd,
        shippingDzd,
        discountDzd: appliedDiscount,
        totalDzd,
        status: "NEW",
        isDuplicate24h,
        isSuspectBlacklist: customer.isBlacklisted,
        utmSource: payload.utmSource || null,
        utmMedium: payload.utmMedium || null,
        utmCampaign: payload.utmCampaign || null,
        utmContent: payload.utmContent || null,
        ipAddress,
        userAgent,
        items: {
          create: orderItemsData,
        },
        logs: {
          create: {
            userId: createdByUserId,
            action: "ORDER_CREATED",
            note: createdByUserId
              ? "Commande créée manuellement par le staff"
              : "Commande créée via la boutique en ligne",
          },
        },
      },
      include: {
        wilaya: { select: { nameFr: true, nameAr: true } },
        items: {
          select: {
            productId: true,
            bundleId: true,
            productTitle: true,
            quantity: true,
            unitPriceDzd: true,
          },
        },
      },
    });

    return order;
  }, { maxWait: 10000, timeout: 15000 });

  // Non-blocking Meta CAPI event (only for storefront/ad orders)
  if (!createdByUserId) {
    void sendMetaCapiPurchaseEvent(created);
  }

  return created;
}

export async function createPublicOrder(payload, reqMeta) {
  const order = await createCodOrder(payload, {
    ipAddress: reqMeta.ipAddress,
    userAgent: reqMeta.userAgent,
  });

  return {
    reference: order.reference,
    totalDzd: order.totalDzd,
    subtotalDzd: order.subtotalDzd,
    shippingDzd: order.shippingDzd,
    deliveryType: order.deliveryType,
    wilayaName: order.wilaya.nameFr,
    items: order.items,
  };
}

export async function trackPublicOrder({ ref, phone }) {
  const cleanedPhoneInput = phone.replace(/[\s\-().]/g, "").trim();

  const order = await prisma.order.findUnique({
    where: { reference: ref.toUpperCase() },
    select: {
      reference: true,
      customerPhone: true,
      status: true,
      carrierName: true,
      trackingCode: true,
      deliveryType: true,
      totalDzd: true,
      createdAt: true,
      shippedAt: true,
      deliveredAt: true,
      wilaya: {
        select: { code: true, nameFr: true, nameAr: true },
      },
    },
  });

  if (!order) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Commande introuvable.");
  }

  // Match either last 4 digits or normalized full phone
  let phoneMatches = false;
  if (cleanedPhoneInput.length === 4) {
    phoneMatches = order.customerPhone.endsWith(cleanedPhoneInput);
  } else {
    const normalized = normalizeAlgerianPhone(cleanedPhoneInput);
    phoneMatches = order.customerPhone === normalized;
  }

  if (!phoneMatches) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Commande introuvable pour ce numéro.");
  }

  return {
    reference: order.reference,
    status: order.status,
    carrierName: order.carrierName,
    trackingCode: order.trackingCode,
    deliveryType: order.deliveryType,
    totalDzd: order.totalDzd,
    wilaya: order.wilaya,
    createdAt: order.createdAt,
    shippedAt: order.shippedAt,
    deliveredAt: order.deliveredAt,
  };
}

export async function getPublicSettings() {
  const settings = await prisma.storeSetting.findMany({
    where: { key: { in: PUBLIC_SETTING_KEYS } },
  });
  return Object.fromEntries(settings.map((s) => [s.key, s.value]));
}
