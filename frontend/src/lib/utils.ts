import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format integer DZD amount: 2900 -> "2 900 DA"
 * Wrapped in Unicode LRI/PDI (\u2066...\u2069) so RTL pages keep "3 200 DA" in LTR order.
 */
export function formatDzd(amount: number | null | undefined): string {
  const safe = Number.isFinite(amount) ? Math.round(Number(amount)) : 0;
  const formatted = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `\u2066${formatted} DA\u2069`;
}

/**
 * Normalize Algerian phone numbers (+213 / 00213 / spaces / dashes -> 0XXXXXXXXX)
 */
export function normalizeDzPhone(raw: string): string {
  let cleaned = raw.replace(/[\s\-().]/g, "");
  if (cleaned.startsWith("+213")) {
    cleaned = "0" + cleaned.slice(4);
  } else if (cleaned.startsWith("00213")) {
    cleaned = "0" + cleaned.slice(5);
  } else if (cleaned.startsWith("213") && cleaned.length === 12) {
    cleaned = "0" + cleaned.slice(3);
  }
  return cleaned;
}

export function toInternationalDzPhone(phone: string): string {
  const norm = normalizeDzPhone(phone);
  if (norm.startsWith("0") && norm.length === 10) {
    return `213${norm.slice(1)}`;
  }
  return norm;
}

export function buildWhatsAppUrl(params: {
  phone: string;
  customerName: string;
  reference: string;
  productTitle: string;
  wilayaName: string;
  totalDzd: number;
}): string {
  const intl = toInternationalDzPhone(params.phone);
  const message = `Salam ${params.customerName}, m3ak Outily b khossos talab dyalek #${params.reference} (${params.productTitle}) l ${params.wilayaName} b ${formatDzd(params.totalDzd)}. Momkin t'akked lina l'adresse?`;
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}

export function formatDateFr(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("fr-DZ", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTimeFr(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("fr-DZ", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}
