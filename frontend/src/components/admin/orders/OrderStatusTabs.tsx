import { Tabs } from "@/components/ui/tabs";

export const ORDER_TABS = [
  { value: "", label: "Toutes" },
  { value: "NEW", label: "Nouvelles" },
  { value: "ATTEMPTS", label: "Tentatives" },
  { value: "CALLBACK_SCHEDULED", label: "Rappels" },
  { value: "CONFIRMED", label: "Confirmées" },
  { value: "SHIPPED", label: "Expédiées" },
  { value: "DELIVERED", label: "Livrées" },
  { value: "RETURNED", label: "Retournées" },
  { value: "CANCELLED", label: "Annulées" },
];

export function OrderStatusTabs({
  value,
  onChange,
  counts = {},
}: {
  value: string;
  onChange: (status: string) => void;
  counts?: Record<string, number>;
}) {
  const items = ORDER_TABS.map((t) => {
    if (t.value === "") return t;
    if (t.value === "ATTEMPTS") {
      const attemptCount =
        (counts.ATTEMPT_1 ?? 0) +
        (counts.ATTEMPT_2 ?? 0) +
        (counts.ATTEMPT_3 ?? 0);
      return { ...t, count: attemptCount };
    }
    return typeof counts[t.value] === "number"
      ? { ...t, count: counts[t.value] }
      : t;
  });
  return <Tabs items={items} value={value} onChange={onChange} />;
}
