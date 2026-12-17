import prisma from "../../config/prisma.js";
import { AppError } from "../../utils/AppError.js";

export async function listAllWilayas() {
  return prisma.wilayaRate.findMany({
    orderBy: { code: "asc" },
  });
}

export async function updateWilaya(code, data) {
  const existing = await prisma.wilayaRate.findUnique({ where: { code } });
  if (!existing) {
    throw new AppError(404, "WILAYA_NOT_FOUND", `Wilaya ${code} introuvable.`);
  }

  return prisma.wilayaRate.update({
    where: { code },
    data,
  });
}

export async function bulkUpdateWilayas(wilayas) {
  return prisma.$transaction(async (tx) => {
    const updated = [];
    for (const item of wilayas) {
      const { code, ...fields } = item;
      const res = await tx.wilayaRate.update({
        where: { code },
        data: fields,
      });
      updated.push(res);
    }
    return updated;
  });
}
