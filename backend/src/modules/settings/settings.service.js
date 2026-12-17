import prisma from "../../config/prisma.js";
import { SENSITIVE_SETTING_KEYS } from "../../config/constants.js";

function maskSecret(val) {
  if (!val) return "";
  if (val.length <= 4) return "****";
  return `****${val.slice(-4)}`;
}

export async function listSettings() {
  const rows = await prisma.storeSetting.findMany({
    orderBy: { key: "asc" },
  });

  return rows.map((r) => ({
    key: r.key,
    value: SENSITIVE_SETTING_KEYS.includes(r.key) ? maskSecret(r.value) : r.value,
    isSensitive: SENSITIVE_SETTING_KEYS.includes(r.key),
    updatedAt: r.updatedAt,
  }));
}

export async function upsertSettings(settings) {
  await prisma.$transaction(async (tx) => {
    for (const item of settings) {
      // Skip unchanged masked placeholders (e.g. "****1234")
      if (SENSITIVE_SETTING_KEYS.includes(item.key) && item.value.startsWith("****")) {
        continue;
      }

      await tx.storeSetting.upsert({
        where: { key: item.key },
        update: { value: item.value },
        create: { key: item.key, value: item.value },
      });
    }
  });

  return listSettings();
}
