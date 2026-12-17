import crypto from "crypto";
import { AppError } from "../utils/AppError.js";
import { SUPPORTED_CARRIERS } from "../config/constants.js";
import { YalidineAdapter } from "./YalidineAdapter.js";
import { MockCarrierAdapter } from "./MockCarrierAdapter.js";

/**
 * Normalizes external carrier status strings to Outily OrderStatus.
 */
export function mapExternalCarrierStatus(rawStatus) {
  if (!rawStatus) return null;
  const s = String(rawStatus).trim().toUpperCase();

  if (["DELIVERED", "LIVRÉ", "LIVRE", "LIVREE"].includes(s)) return "DELIVERED";
  if (["RETURNED", "RETOURNÉ", "RETOURNE", "RETOUR_CLIENT", "ECHEC_LIVRAISON"].includes(s))
    return "RETURNED";
  if (["RETURN_IN_PROGRESS", "RETOUR_EN_COURS", "VERS_WILAYA_RETOUR"].includes(s))
    return "RETURN_IN_PROGRESS";
  if (["OUT_FOR_DELIVERY", "SORTI_EN_LIVRAISON", "EN_LIVRAISON"].includes(s))
    return "OUT_FOR_DELIVERY";
  if (["AT_DESK", "AU_BUREAU", "STOP_DESK", "PRETE_A_RECUPERER", "ARRIVED_AT_DESK"].includes(s))
    return "AT_DESK";
  if (["IN_TRANSIT", "EN_TRANSIT", "EXPÉDIÉ", "EXPEDIE", "TRANSIT", "CENTRE"].includes(s))
    return "IN_TRANSIT";

  return null;
}

export function generateTrackingCode(prefix) {
  const rand = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `${prefix}-${rand}`;
}

export function getCarrierAdapter(carrierName) {
  const normalized = String(carrierName || "").toUpperCase();
  if (!SUPPORTED_CARRIERS.includes(normalized)) {
    throw new AppError(400, "UNSUPPORTED_CARRIER", `Transporteur non supporté: ${carrierName}`);
  }

  switch (normalized) {
    case "YALIDINE":
      return new YalidineAdapter();
    case "ZR_EXPRESS":
      return new MockCarrierAdapter("ZR_EXPRESS", "ZRE");
    case "MAYSTRO":
      return new MockCarrierAdapter("MAYSTRO", "MYS");
    case "ECOTRACK":
      return new MockCarrierAdapter("ECOTRACK", "ECO");
    default:
      return new MockCarrierAdapter(normalized, "TRK");
  }
}
