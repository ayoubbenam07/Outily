"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/shared/StatusPill";
import { EmptyState } from "@/components/shared/EmptyState";
import { shippingApi } from "@/lib/api/shipping.api";
import { queryKeys } from "@/lib/queryKeys";
import { formatDzd } from "@/lib/utils";
import type { Order } from "@/types/api.types";

export function ReturnsTable({ returns }: { returns: Order[] }) {
  const queryClient = useQueryClient();

  const resolveMutation = useMutation({
    mutationFn: ({
      orderId,
      resolution,
    }: {
      orderId: string;
      resolution: "RESTOCKED" | "DAMAGED_LOSS";
    }) => shippingApi.resolveReturn(orderId, resolution),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.returnsQueue(),
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
    },
  });

  if (returns.length === 0) {
    return (
      <EmptyState
        title="Aucun retour en attente"
        description="Tous les colis retournés ont été réconciliés."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E4E4E7] bg-[#F9FAFB] text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
            <tr>
              <th className="px-4 py-3">Réf</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Transporteur</th>
              <th className="px-4 py-3">Frais Retour</th>
              <th className="px-4 py-3">Résolution</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E4E7]">
            {returns.map((order) => (
              <tr key={order.id} className="hover:bg-[#F9FAFB]">
                <td className="px-4 py-3 font-semibold text-[#111111] tabular-nums">
                  #{order.reference}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-[#111111]">
                    {order.customerName}
                  </p>
                  <p className="text-[11px] text-[#52525B]" dir="ltr">
                    {order.customerPhone}
                  </p>
                </td>
                <td className="px-4 py-3">
                  {order.carrierName || "—"}
                  {order.trackingCode ? ` (${order.trackingCode})` : ""}
                </td>
                <td className="px-4 py-3 tabular-nums text-[#EF4444]">
                  {formatDzd(order.returnFeeDzd)}
                </td>
                <td className="px-4 py-3">
                  <StatusPill status={order.returnResolution} />
                </td>
                <td className="px-4 py-3 text-right">
                  {order.returnResolution === "PENDING" && (
                    <div className="inline-flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={resolveMutation.isPending}
                        onClick={() =>
                          resolveMutation.mutate({
                            orderId: order.id,
                            resolution: "RESTOCKED",
                          })
                        }
                      >
                        <PackageCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Réintégrer</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="danger-outline"
                        loading={resolveMutation.isPending}
                        onClick={() =>
                          resolveMutation.mutate({
                            orderId: order.id,
                            resolution: "DAMAGED_LOSS",
                          })
                        }
                      >
                        <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Perte / Abîmé</span>
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
