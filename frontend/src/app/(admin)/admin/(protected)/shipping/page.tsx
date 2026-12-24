"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Tabs } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ReadyToShipTable } from "@/components/admin/shipping/ReadyToShipTable";
import { ReturnsTable } from "@/components/admin/shipping/ReturnsTable";
import { shippingApi } from "@/lib/api/shipping.api";
import { queryKeys } from "@/lib/queryKeys";

export default function AdminShippingPage() {
  const [tab, setTab] = React.useState("ready");

  const { data: readyOrders = [], isLoading: readyLoading } = useQuery({
    queryKey: queryKeys.admin.shippingQueue(),
    queryFn: () => shippingApi.listReady(),
  });

  const { data: returns = [], isLoading: returnsLoading } = useQuery({
    queryKey: queryKeys.admin.returnsQueue(),
    queryFn: () => shippingApi.listReturns("PENDING"),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#111111]">
            Expéditions &amp; Retours
          </h1>
          <p className="text-xs text-[#52525B]">
            Envoi groupé vers Yalidine / ZR Express / Maystro et réconciliation
            des retours.
          </p>
        </div>

        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            {
              value: "ready",
              label: "Prêtes à expédier",
              count: readyOrders.length,
            },
            {
              value: "returns",
              label: "Retours à traiter",
              count: returns.length,
            },
          ]}
        />
      </div>

      {tab === "ready" ? (
        readyLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <ReadyToShipTable orders={readyOrders} />
        )
      ) : returnsLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <ReturnsTable returns={returns} />
      )}
    </div>
  );
}
