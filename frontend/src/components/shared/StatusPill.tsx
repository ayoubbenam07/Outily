import { cn } from "@/lib/utils";

type DotColor = "amber" | "blue" | "emerald" | "red";

const STATUS_MAP: Record<string, { label: string; dot: DotColor }> = {
  // OrderStatus
  NEW: { label: "Nouvelle", dot: "amber" },
  ATTEMPT_1: { label: "Tentative 1", dot: "amber" },
  ATTEMPT_2: { label: "Tentative 2", dot: "amber" },
  ATTEMPT_3: { label: "Tentative 3", dot: "amber" },
  CALLBACK_SCHEDULED: { label: "Rappel prévu", dot: "amber" },
  CONFIRMED: { label: "Confirmée", dot: "blue" },
  SHIPPED: { label: "Expédiée", dot: "blue" },
  IN_TRANSIT: { label: "En transit", dot: "blue" },
  AT_DESK: { label: "Au bureau", dot: "blue" },
  OUT_FOR_DELIVERY: { label: "En livraison", dot: "blue" },
  DELIVERED: { label: "Livrée", dot: "emerald" },
  RETURN_IN_PROGRESS: { label: "Retour en cours", dot: "red" },
  RETURNED: { label: "Retournée", dot: "red" },
  CANCELLED: { label: "Annulée", dot: "red" },
  // ProductStatus
  ACTIVE: { label: "Actif", dot: "emerald" },
  DRAFT: { label: "Brouillon", dot: "amber" },
  OUT_OF_STOCK: { label: "Rupture", dot: "red" },
  ARCHIVED: { label: "Archivé", dot: "amber" },
  // ReturnResolution
  PENDING: { label: "En attente", dot: "amber" },
  RESTOCKED: { label: "Réintégré", dot: "emerald" },
  DAMAGED_LOSS: { label: "Perte / Abîmé", dot: "red" },
  // PayoutStatus
  PARTIAL: { label: "Partiel", dot: "amber" },
  RECONCILED: { label: "Réconcilié", dot: "emerald" },
  // Customer risk
  BLACKLIST: { label: "Blacklisté", dot: "red" },
};

const DOT_CLASSES: Record<DotColor, string> = {
  amber: "bg-[#F59E0B]",
  blue: "bg-[#3B82F6]",
  emerald: "bg-[#10B981]",
  red: "bg-[#EF4444]",
};

interface StatusPillProps {
  status: string;
  labelOverride?: string;
  className?: string;
}

export function StatusPill({
  status,
  labelOverride,
  className,
}: StatusPillProps) {
  const entry = STATUS_MAP[status] ?? { label: status, dot: "amber" as DotColor };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F5] px-2.5 py-1 text-xs font-medium text-[#111111] whitespace-nowrap",
        className
      )}
    >
      <span
        className={cn("h-1.5 w-1.5 rounded-full shrink-0", DOT_CLASSES[entry.dot])}
      />
      <span>{labelOverride ?? entry.label}</span>
    </span>
  );
}
