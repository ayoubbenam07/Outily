"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { RoleGuard } from "@/components/admin/RoleGuard";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { analyticsApi } from "@/lib/api/analytics.api";
import { queryKeys } from "@/lib/queryKeys";
import { formatDzd } from "@/lib/utils";

export default function AdminAnalyticsPage() {
  const { data: utm = [] } = useQuery({
    queryKey: queryKeys.admin.analytics({ section: "utm" }),
    queryFn: () => analyticsApi.getUtm(),
  });

  const { data: deliveryModes = [] } = useQuery({
    queryKey: queryKeys.admin.analytics({ section: "deliveryModes" }),
    queryFn: () => analyticsApi.getDeliveryModes(),
  });

  const { data: cancelReasons = [] } = useQuery({
    queryKey: queryKeys.admin.analytics({ section: "cancelReasons" }),
    queryFn: () => analyticsApi.getCancelReasons(),
  });

  const { data: staff = [] } = useQuery({
    queryKey: queryKeys.admin.analytics({ section: "staff" }),
    queryFn: () => analyticsApi.getStaffPerformance(),
  });

  return (
    <RoleGuard requireAdmin>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#111111]">
            Analytics &amp; Attribution UTM
          </h1>
          <p className="text-xs text-[#52525B]">
            Performance des créatives Meta/TikTok, modes de livraison et équipe.
          </p>
        </div>

        {/* UTM Table */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Créatives UTM</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E4E4E7] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                <tr>
                  <th className="py-2.5 pe-4">Campagne</th>
                  <th className="py-2.5 px-4">Créative (utm_content)</th>
                  <th className="py-2.5 px-4 text-right">Leads</th>
                  <th className="py-2.5 px-4 text-right">Confirmées</th>
                  <th className="py-2.5 px-4 text-right">Livrées</th>
                  <th className="py-2.5 ps-4 text-right">CA Livré</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {utm.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-[#A1A1AA]">
                      Aucune donnée UTM disponible.
                    </td>
                  </tr>
                ) : (
                  utm.map((row, idx) => (
                    <tr key={`${row.utmCampaign}-${row.utmContent}-${idx}`}>
                      <td className="py-2.5 pe-4 font-medium">
                        {row.utmCampaign || "Direct"}
                      </td>
                      <td className="py-2.5 px-4 text-[#52525B]">
                        {row.utmContent || "—"}
                      </td>
                      <td className="py-2.5 px-4 text-right tabular-nums">
                        {row.leads}
                      </td>
                      <td className="py-2.5 px-4 text-right tabular-nums">
                        {row.confirmed}
                      </td>
                      <td className="py-2.5 px-4 text-right tabular-nums">
                        {row.delivered}
                      </td>
                      <td className="py-2.5 ps-4 text-right font-semibold tabular-nums">
                        {formatDzd(row.revenueDzd)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Delivery Modes & Cancel Reasons */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Stop Desk vs Domicile</CardTitle>
            </CardHeader>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deliveryModes}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                  <XAxis dataKey="deliveryType" tick={{ fontSize: 11, fill: "#52525B" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#A1A1AA" }} />
                  <Tooltip />
                  <Bar dataKey="orders" name="Commandes" fill="#111111" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="delivered" name="Livrées" fill="#A1A1AA" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Motifs d&apos;annulation</CardTitle>
            </CardHeader>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cancelReasons}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                  <XAxis dataKey="reason" tick={{ fontSize: 10, fill: "#52525B" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#A1A1AA" }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Annulations" fill="#111111" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Staff Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Confirmateurs</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E4E4E7] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                <tr>
                  <th className="py-2.5 pe-4">Membre</th>
                  <th className="py-2.5 px-4 text-right">Traitées</th>
                  <th className="py-2.5 px-4 text-right">Confirmées</th>
                  <th className="py-2.5 px-4 text-right">Livrées</th>
                  <th className="py-2.5 ps-4 text-right">Taux Confirmation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {staff.map((s) => (
                  <tr key={s.userId}>
                    <td className="py-2.5 pe-4 font-medium">{s.name}</td>
                    <td className="py-2.5 px-4 text-right tabular-nums">
                      {s.handled}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums">
                      {s.confirmed}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums">
                      {s.delivered}
                    </td>
                    <td className="py-2.5 ps-4 text-right font-semibold tabular-nums">
                      {Math.round(s.confirmationRate)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </RoleGuard>
  );
}
