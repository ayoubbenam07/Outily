/**
 * Generates an atomic sequential order reference (e.g. "OUT-1001")
 * using the PostgreSQL sequence `order_ref_seq`.
 *
 * @param {import("../generated/prisma/client.js").PrismaClient | import("../generated/prisma/client.js").Prisma.TransactionClient} tx
 * @returns {Promise<string>}
 */
export async function nextOrderReference(tx) {
  const rows = await tx.$queryRawUnsafe(`SELECT nextval('order_ref_seq')::bigint AS seq`);
  const seq = rows?.[0]?.seq;
  return `OUT-${seq}`;
}
