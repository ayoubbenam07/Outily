import bcrypt from "bcryptjs";
import prisma from "../../config/prisma.js";
import { BCRYPT_ROUNDS } from "../../config/constants.js";
import { AppError } from "../../utils/AppError.js";

const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

export async function listUsers() {
  const users = await prisma.user.findMany({
    select: {
      ...USER_PUBLIC_SELECT,
      _count: {
        select: {
          assignedOrders: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  // Count how many orders each staff member confirmed via OrderLog
  const confirmationCounts = await prisma.orderLog.groupBy({
    by: ["userId"],
    where: {
      userId: { not: null },
      action: "STATUS_CHANGED",
      note: { contains: "CONFIRMED" },
    },
    _count: { _all: true },
  });

  const confirmMap = new Map(
    confirmationCounts.map((c) => [c.userId, c._count._all])
  );

  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
    assignedOrdersCount: u._count.assignedOrders,
    confirmedOrdersCount: confirmMap.get(u.id) || 0,
  }));
}

export async function createUser({ name, email, password, role }) {
  const normalizedEmail = email.toLowerCase();
  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(409, "EMAIL_EXISTS", "Un compte avec cet email existe déjà.");
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  return prisma.user.create({
    data: {
      name,
      email: normalizedEmail,
      passwordHash,
      role,
    },
    select: USER_PUBLIC_SELECT,
  });
}

export async function updateUser(id, data) {
  const existing = await prisma.user.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(404, "NOT_FOUND", "Utilisateur introuvable.");
  }

  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.role !== undefined) updateData.role = data.role;
  if (data.isActive !== undefined) updateData.isActive = data.isActive;
  if (data.password !== undefined) {
    updateData.passwordHash = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
  }

  return prisma.user.update({
    where: { id },
    data: updateData,
    select: USER_PUBLIC_SELECT,
  });
}
