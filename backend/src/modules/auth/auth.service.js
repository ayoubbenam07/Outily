import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";

function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, email: user.email },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN }
  );
}

function signRefreshToken(user) {
  return jwt.sign(
    { sub: user.id, type: "refresh" },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN }
  );
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user || !user.isActive) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Email ou mot de passe incorrect.");
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Email ou mot de passe incorrect.");
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  return {
    accessToken,
    refreshToken,
    user: sanitizeUser(user),
  };
}

export async function refreshSession(refreshToken) {
  if (!refreshToken) {
    throw new AppError(401, "UNAUTHORIZED", "Refresh token manquant.");
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError(401, "UNAUTHORIZED", "Refresh token invalide ou expiré.");
  }

  if (decoded?.type !== "refresh" || !decoded?.sub) {
    throw new AppError(401, "UNAUTHORIZED", "Refresh token invalide.");
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.sub },
  });

  if (!user || !user.isActive) {
    throw new AppError(401, "UNAUTHORIZED", "Compte utilisateur introuvable ou désactivé.");
  }

  const accessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);

  return {
    accessToken,
    refreshToken: newRefreshToken,
    user: sanitizeUser(user),
  };
}

export async function getMe(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new AppError(404, "NOT_FOUND", "Utilisateur introuvable.");
  }

  return user;
}
