import { AppError } from "./AppError.js";

const ALGERIAN_MOBILE_REGEX = /^(05|06|07)\d{8}$/;

/**
 * Normalizes an Algerian mobile phone number to 10-digit format (05/06/07XXXXXXXX).
 * Strips spaces, dashes, dots, and parentheses; converts +213 or 00213 prefix to 0.
 * Throws 400 AppError if invalid.
 *
 * @param {string} rawPhone
 * @returns {string}
 */
export function normalizeAlgerianPhone(rawPhone) {
  if (typeof rawPhone !== "string") {
    throw new AppError(400, "INVALID_PHONE", "Numéro de téléphone invalide.");
  }

  let cleaned = rawPhone.replace(/[\s\-().]/g, "").trim();

  if (cleaned.startsWith("+213")) {
    cleaned = "0" + cleaned.slice(4);
  } else if (cleaned.startsWith("00213")) {
    cleaned = "0" + cleaned.slice(5);
  }

  if (!ALGERIAN_MOBILE_REGEX.test(cleaned)) {
    throw new AppError(
      400,
      "INVALID_PHONE",
      "Le numéro de téléphone doit être un mobile algérien valide (05, 06 ou 07 suivi de 8 chiffres)."
    );
  }

  return cleaned;
}

/**
 * Formats a normalized 0XXXXXXXXX phone into international 213XXXXXXXXX for WhatsApp / Meta CAPI.
 * @param {string} normalizedPhone
 * @returns {string}
 */
export function toInternationalAlgerianPhone(normalizedPhone) {
  if (normalizedPhone.startsWith("0")) {
    return "213" + normalizedPhone.slice(1);
  }
  return normalizedPhone;
}
