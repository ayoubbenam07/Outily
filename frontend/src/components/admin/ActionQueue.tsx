import Link from "next/link";
import { AlertTriangle, Clock, Package, RotateCcw } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { ActionQueueData } from "@/lib/api/analytics.api";

export function ActionQueue({ queue }: { queue?: ActionQueueData }) {
  const staleCount = queue?.staleNewOrders?.length ?? 0;
  const callbacksCount = queue?.dueCallbacks?.length ?? 0;
  const lowStockCount = queue?.lowStockProducts?.length ?? 0;
  const stuckCount = queue?.stuckParcels?.length ?? 0;
  const returnsCount = queue?.pendingReturnsCount ?? 0;

  const items = [
    {
      href: "/admin/orders?status=NEW",
      icon: Clock,
      dot: "bg-[#F59E0B]",
      label: "Nouvelles > 2h sans appel",
      count: staleCount,
    },
    {
      href: "/admin/orders?status=CALLBACK_SCHEDULED",
      icon: AlertTriangle,
      dot: "bg-[#F59E0B]",
      label: "Rappels programmés dus",
      count: callbacksCount,
    },
    {
      href: "/admin/products",
      icon: Package,
      dot: "bg-[#EF4444]",
      label: "Produits en stock faible",
      count: lowStockCount,
    },
    {
      href: "/admin/shipping",
      icon: RotateCcw,
      dot: "bg-[#3B82F6]",
      label: "Colis bloqués > 72h",
      count: stuckCount,
    },
    {
      href: "/admin/shipping",
      icon: RotateCcw,
      dot: "bg-[#EF4444]",
      label: "Retours à réconcilier",
      count: returnsCount,
    },
  ];

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>File d&apos;action urgente</CardTitle>
        <p className="text-xs text-[#52525B]">
          Priorités opérationnelles du moment
        </p>
      </CardHeader>

      <div className="divide-y divide-[#E4E4E7]">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center justify-between py-3 text-sm transition-colors hover:bg-[#F9FAFB] px-2 -mx-2 rounded-lg"
            >
              <span className="flex items-center gap-2.5 text-[#111111]">
                <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                <Icon className="h-4 w-4 text-[#52525B]" strokeWidth={1.5} />
                <span className="text-xs font-medium">{item.label}</span>
              </span>
              <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-xs font-semibold text-[#111111] tabular-nums">
                {item.count}
              </span>
            </Link>
          );
        })}
      </div>
    </Card>
  );
}
