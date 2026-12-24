"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Plus, Search } from "lucide-react";
import { OrderStatusTabs } from "@/components/admin/orders/OrderStatusTabs";
import { OrdersTable } from "@/components/admin/orders/OrdersTable";
import { ConfirmationDrawer } from "@/components/admin/orders/ConfirmationDrawer";
import { ManualOrderModal } from "@/components/admin/orders/ManualOrderModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ordersApi } from "@/lib/api/orders.api";
import { queryKeys } from "@/lib/queryKeys";
import type { Order, OrderStatus } from "@/types/api.types";

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [statusTab, setStatusTab] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [activeOrderId, setActiveOrderId] = React.useState<string | null>(null);
  const [manualOpen, setManualOpen] = React.useState(false);

  const queryParams = {
    status: (statusTab || undefined) as OrderStatus | "ATTEMPTS" | undefined,
    search: search.trim() || undefined,
    page,
    limit: 20,
  };

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.admin.orders(queryParams),
    queryFn: () => ordersApi.list(queryParams),
  });

  const quickConfirmMutation = useMutation({
    mutationFn: (order: Order) =>
      ordersApi.updateStatus(order.id, { status: "CONFIRMED" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.orderCounts() });
    },
  });

  const handleExportCsv = async () => {
    const blob = await ordersApi.exportCsv(queryParams);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `outily-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const orders = data?.items ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#111111]">
            Confirmation Hub
          </h1>
          <p className="text-xs text-[#52525B]">
            Traitement rapide des appels COD et validation des adresses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleExportCsv}>
            <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Exporter CSV</span>
          </Button>
          <Button size="sm" onClick={() => setManualOpen(true)}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Commande manuelle</span>
          </Button>
        </div>
      </div>

      {/* Status Tabs + Search */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <OrderStatusTabs
          value={statusTab}
          counts={data?.statusCounts}
          onChange={(val) => {
            setStatusTab(val);
            setPage(1);
          }}
        />
        <div className="relative w-full lg:w-64">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]"
            strokeWidth={1.5}
          />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Réf, nom ou téléphone..."
            className="ps-8 h-9 text-xs"
          />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <Skeleton className="h-80 w-full" />
      ) : orders.length === 0 ? (
        <EmptyState
          title="Aucune commande"
          description="Aucune commande ne correspond à ces filtres."
        />
      ) : (
        <OrdersTable
          orders={orders}
          activeOrderId={activeOrderId}
          onSelectOrder={(o) => setActiveOrderId(o.id)}
          onQuickConfirm={(o) => quickConfirmMutation.mutate(o)}
        />
      )}

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#52525B]">
          <span>
            Page {meta.page} / {meta.totalPages} ({meta.total} total)
          </span>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={meta.page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Précédent
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={meta.page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Suivant
            </Button>
          </div>
        </div>
      )}

      <ConfirmationDrawer
        orderId={activeOrderId}
        onClose={() => setActiveOrderId(null)}
      />

      <ManualOrderModal
        open={manualOpen}
        onClose={() => setManualOpen(false)}
      />
    </div>
  );
}
