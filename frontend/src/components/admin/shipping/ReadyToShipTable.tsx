"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Printer, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/shared/EmptyState";
import { shippingApi, type SupportedCarrier } from "@/lib/api/shipping.api";
import { queryKeys } from "@/lib/queryKeys";
import { formatDzd } from "@/lib/utils";
import type { Order } from "@/types/api.types";

export function ReadyToShipTable({ orders }: { orders: Order[] }) {
  const queryClient = useQueryClient();
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [carrier, setCarrier] = React.useState<SupportedCarrier>("YALIDINE");

  const allSelected =
    orders.length > 0 && selectedIds.length === orders.length;

  const toggleAll = () => {
    setSelectedIds(allSelected ? [] : orders.map((o) => o.id));
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const pushMutation = useMutation({
    mutationFn: () => shippingApi.pushCarrier(selectedIds, carrier),
    onSuccess: () => {
      setSelectedIds([]);
      queryClient.invalidateQueries({
        queryKey: queryKeys.admin.shippingQueue(),
      });
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
    },
  });

  const labelsMutation = useMutation({
    mutationFn: () => shippingApi.generateLabels(selectedIds),
    onSuccess: (data) => {
      const win = window.open("", "_blank");
      if (!win) return;
      const html = (data.labels || [])
        .map(
          (l) =>
            l.html ||
            `<div style="border:1px solid #111;padding:16px;margin:12px;font-family:sans-serif;"><h3>OUTILY — #${l.reference}</h3><p>Tracking: ${l.trackingCode || "N/A"}</p></div>`
        )
        .join("");
      win.document.write(
        `<html><head><title>Bordereaux Outily</title></head><body>${html}<script>window.print();</script></body></html>`
      );
      win.document.close();
    },
  });

  if (orders.length === 0) {
    return (
      <EmptyState
        title="Aucune commande prête à expédier"
        description="Les commandes confirmées apparaîtront ici pour l'envoi transporteur."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E4E7] bg-white p-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#52525B] tabular-nums">
            {selectedIds.length} sélectionnée(s)
          </span>
          <div className="w-40">
            <Select
              value={carrier}
              onChange={(e) => setCarrier(e.target.value as SupportedCarrier)}
            >
              <option value="YALIDINE">Yalidine</option>
              <option value="ZR_EXPRESS">ZR Express</option>
              <option value="MAYSTRO">Maystro</option>
              <option value="ECOTRACK">Ecotrack</option>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={selectedIds.length === 0}
            loading={labelsMutation.isPending}
            onClick={() => labelsMutation.mutate()}
          >
            <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Imprimer Bordereaux</span>
          </Button>
          <Button
            size="sm"
            disabled={selectedIds.length === 0}
            loading={pushMutation.isPending}
            onClick={() => pushMutation.mutate()}
          >
            <Truck className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Envoyer au transporteur</span>
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E4E4E7] bg-[#F9FAFB] text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
              <tr>
                <th className="px-4 py-3 w-10">
                  <Checkbox checked={allSelected} onCheckedChange={toggleAll} />
                </th>
                <th className="px-4 py-3">Réf</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Destination</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3 text-right">COD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7]">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-4 py-3">
                    <Checkbox
                      checked={selectedIds.includes(order.id)}
                      onCheckedChange={() => toggleOne(order.id)}
                    />
                  </td>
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
                    {String(order.wilayaCode).padStart(2, "0")} -{" "}
                    {order.wilaya?.nameFr} · {order.commune}
                  </td>
                  <td className="px-4 py-3">
                    {order.deliveryType === "STOP_DESK"
                      ? "Stop Desk"
                      : "Domicile"}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatDzd(order.totalDzd)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
