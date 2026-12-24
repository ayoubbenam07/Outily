"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { FunnelPoint } from "@/lib/api/analytics.api";

export function FunnelChart({ data }: { data: FunnelPoint[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Entonnoir COD</CardTitle>
          <p className="text-xs text-[#52525B]">
            Reçues vs Confirmées vs Livrées
          </p>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-[#52525B]">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#111111]" /> Reçues
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#52525B]" /> Confirmées
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#A1A1AA]" /> Livrées
          </span>
        </div>
      </CardHeader>

      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "#A1A1AA" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#A1A1AA" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#FFFFFF",
                borderColor: "#E4E4E7",
                borderRadius: "8px",
                fontSize: "12px",
              }}
            />
            <Area
              type="monotone"
              dataKey="received"
              name="Reçues"
              stroke="#111111"
              strokeWidth={2}
              fill="#111111"
              fillOpacity={0.06}
            />
            <Area
              type="monotone"
              dataKey="confirmed"
              name="Confirmées"
              stroke="#52525B"
              strokeWidth={1.75}
              fill="#52525B"
              fillOpacity={0.04}
            />
            <Area
              type="monotone"
              dataKey="delivered"
              name="Livrées"
              stroke="#A1A1AA"
              strokeWidth={1.5}
              fill="#A1A1AA"
              fillOpacity={0.03}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
