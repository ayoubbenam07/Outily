"use client";

import { useQuery } from "@tanstack/react-query";
import { KpiCard } from "@/components/admin/KpiCard";
import { FunnelChart } from "@/components/admin/FunnelChart";
import { ActionQueue } from "@/components/admin/ActionQueue";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { analyticsApi } from "@/lib/api/analytics.api";
import { queryKeys } from "@/lib/queryKeys";
import { useAuthStore } from "@/stores/useAuthStore";
import { formatDzd } from "@/lib/utils";

export default function AdminOverviewPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "ADMIN";

  const { data: kpis, isLoading: kpisLoading } = useQuery({
    queryKey: queryKeys.admin.overview({ section: "kpis" }),
    queryFn: () => analyticsApi.getKpis(),
  });

  const { data: funnel = [] } = useQuery({
    queryKey: queryKeys.admin.overview({ section: "funnel" }),
    queryFn: () => analyticsApi.getFunnelChart(),
  });

  const { data: queue } = useQuery({
    queryKey: queryKeys.admin.overview({ section: "queue" }),
    queryFn: () => analyticsApi.getActionQueue(),
  });

  const { data: topWilayas = [] } = useQuery({
    queryKey: queryKeys.admin.overview({ section: "wilayas" }),
    queryFn: () => analyticsApi.getTopWilayas(),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-[-0.02em] text-[#111111]">
          Vue d&apos;ensemble
        </h1>
        <p className="text-xs text-[#52525B]">
          Suivi temps réel des confirmations, expéditions et performances COD.
        </p>
      </div>

      {/* KPI Grid (Financial cards hidden for CONFIRMATEUR) */}
      {kpisLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: isAdmin ? 6 : 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <div
          className={`grid grid-cols-2 gap-4 ${isAdmin ? "md:grid-cols-3 lg:grid-cols-6" : "md:grid-cols-3"}`}
        >
          <KpiCard
            label="Commandes"
            value={kpis?.totalOrders ?? 0}
            sublabel="Total reçues"
          />
          <KpiCard
            label="Taux Confirmation"
            value={`${Math.round(kpis?.confirmationRate ?? 0)}%`}
            sublabel={`${kpis?.confirmedOrders ?? 0} confirmées`}
          />
          <KpiCard
            label="Taux Livraison"
            value={`${Math.round(kpis?.deliveryRate ?? 0)}%`}
            sublabel={`${kpis?.deliveredOrders ?? 0} livrées`}
          />

          {isAdmin && (
            <>
              <KpiCard
                label="CA Livré"
                value={formatDzd(kpis?.revenueDzd ?? 0)}
                sublabel="Encaissements"
              />
              <KpiCard
                label="Dépenses Pub"
                value={formatDzd(kpis?.adSpendDzd ?? 0)}
                sublabel="Meta & TikTok"
              />
              <KpiCard
                label="Bénéfice Net"
                value={formatDzd(kpis?.netProfitDzd ?? 0)}
                sublabel="Marge réelle COD"
              />
            </>
          )}
        </div>
      )}

      {/* Funnel + Action Queue */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <FunnelChart data={funnel} />
        </div>
        <div className="lg:col-span-4">
          <ActionQueue queue={queue} />
        </div>
      </div>

      {/* Top 10 Wilayas */}
      <Card>
        <CardHeader>
          <CardTitle>Top Wilayas</CardTitle>
          <p className="text-xs text-[#52525B]">
            Volume de commandes et livraisons par wilaya
          </p>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4E4E7] text-[#A1A1AA] uppercase tracking-wider text-[10px]">
                <th className="py-2.5 pe-4">Wilaya</th>
                <th className="py-2.5 px-4 text-right">Commandes</th>
                <th className="py-2.5 px-4 text-right">Livrées</th>
                {isAdmin && <th className="py-2.5 ps-4 text-right">CA Livré</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7]">
              {topWilayas.length === 0 ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 4 : 3}
                    className="py-6 text-center text-[#A1A1AA]"
                  >
                    Aucune donnée pour le moment.
                  </td>
                </tr>
              ) : (
                topWilayas.map((w) => (
                  <tr key={w.wilayaCode}>
                    <td className="py-2.5 pe-4 font-medium text-[#111111]">
                      {String(w.wilayaCode).padStart(2, "0")} - {w.nameFr}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums">
                      {w.ordersCount}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums">
                      {w.deliveredCount}
                    </td>
                    {isAdmin && (
                      <td className="py-2.5 ps-4 text-right font-semibold tabular-nums">
                        {formatDzd(w.revenueDzd)}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
