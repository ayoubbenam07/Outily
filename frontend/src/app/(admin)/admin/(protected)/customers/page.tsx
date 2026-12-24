"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusPill } from "@/components/shared/StatusPill";
import { customersApi } from "@/lib/api/customers.api";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/useAuthStore";
import { formatDateFr, formatDzd } from "@/lib/utils";
import type { Customer } from "@/types/api.types";

export default function AdminCustomersPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "ADMIN";
  const [search, setSearch] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.admin.customers({ search }),
    queryFn: () =>
      customersApi.list({ search: search.trim() || undefined }),
  });

  const { data: detail } = useQuery({
    queryKey: queryKeys.admin.customer(selectedId ?? ""),
    queryFn: () => customersApi.getById(selectedId!),
    enabled: Boolean(selectedId),
  });

  const blacklistMutation = useMutation({
    mutationFn: ({ id, isBlacklisted }: { id: string; isBlacklisted: boolean }) =>
      customersApi.toggleBlacklist(id, isBlacklisted),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "customers"] });
    },
  });

  const customers: Customer[] = data?.items ?? [];

  const getReliability = (c: Customer) => {
    if (c.totalOrders === 0) return 100;
    return Math.round((c.deliveredOrders / c.totalOrders) * 100);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#111111]">
            Clients &amp; Fiabilité
          </h1>
          <p className="text-xs text-[#52525B]">
            Historique par numéro de téléphone, score de livraison et blacklist.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]"
            strokeWidth={1.5}
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nom ou téléphone..."
            className="ps-8 h-9 text-xs"
          />
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E4E4E7] bg-[#F9FAFB] text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                <tr>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Téléphone</th>
                  <th className="px-4 py-3 text-right">Commandes</th>
                  <th className="px-4 py-3 text-right">Fiabilité</th>
                  <th className="px-4 py-3 text-right">Total dépensé</th>
                  <th className="px-4 py-3 text-right">Blacklist</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {customers.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className="cursor-pointer hover:bg-[#F9FAFB]"
                  >
                    <td className="px-4 py-3 font-medium text-[#111111]">
                      {c.fullName}
                    </td>
                    <td className="px-4 py-3 tabular-nums" dir="ltr">
                      {c.phone}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {c.deliveredOrders}/{c.totalOrders}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      {getReliability(c)}%
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatDzd(c.totalSpentDzd)}
                    </td>
                    <td
                      className="px-4 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-2">
                        {c.isBlacklisted && <StatusPill status="BLACKLIST" />}
                        {isAdmin && (
                          <Switch
                            checked={c.isBlacklisted}
                            onCheckedChange={(val) =>
                              blacklistMutation.mutate({
                                id: c.id,
                                isBlacklisted: val,
                              })
                            }
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Sheet
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        title={detail?.fullName || "Détails client"}
        subtitle={detail?.phone}
      >
        {detail && (
          <div className="space-y-4 p-6">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg border border-[#E4E4E7] p-3">
                <p className="text-[10px] uppercase text-[#A1A1AA]">Total</p>
                <p className="mt-1 text-base font-bold tabular-nums">
                  {detail.totalOrders}
                </p>
              </div>
              <div className="rounded-lg border border-[#E4E4E7] p-3">
                <p className="text-[10px] uppercase text-[#A1A1AA]">Livrées</p>
                <p className="mt-1 text-base font-bold tabular-nums">
                  {detail.deliveredOrders}
                </p>
              </div>
              <div className="rounded-lg border border-[#E4E4E7] p-3">
                <p className="text-[10px] uppercase text-[#A1A1AA]">Retours</p>
                <p className="mt-1 text-base font-bold tabular-nums">
                  {detail.returnedOrders}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#111111]">
                Historique des commandes
              </p>
              <div className="divide-y divide-[#E4E4E7] rounded-xl border border-[#E4E4E7]">
                {detail.orders?.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold tabular-nums">
                        #{o.reference}
                      </p>
                      <p className="text-[11px] text-[#52525B]">
                        {formatDateFr(o.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-medium tabular-nums">
                        {formatDzd(o.totalDzd)}
                      </span>
                      <StatusPill status={o.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
