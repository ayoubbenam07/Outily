import { env } from "../../config/env.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import * as authService from "./auth.service.js";

const REFRESH_COOKIE_NAME = "refreshToken";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/api/v1/auth",
    maxAge: SEVEN_DAYS_MS,
  };
}

function extractCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return null;
  const pairs = header.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}

export const login = asyncHandler(async (req, res) => {
  const { accessToken, refreshToken, user } = await authService.login(req.body);
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions());
  return sendSuccess(res, { accessToken, user });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = extractCookie(req, REFRESH_COOKIE_NAME);
  const { accessToken, refreshToken, user } = await authService.refreshSession(token);
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions());
  return sendSuccess(res, { accessToken, user });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/api/v1/auth",
  });
  return sendSuccess(res, { message: "Déconnexion réussie." });
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  return sendSuccess(res, user);
});
