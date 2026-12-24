import { KpiCard } from "@/components/admin/KpiCard";
import { formatDzd } from "@/lib/utils";
import type { PnlSummary } from "@/lib/api/finance.api";

export function PnlSummaryStrip({ pnl }: { pnl?: PnlSummary }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
      <KpiCard label="CA Livré" value={formatDzd(pnl?.revenueDzd ?? 0)} />
      <KpiCard
        label="COGS + Emballage"
        value={formatDzd((pnl?.cogsDzd ?? 0) + (pnl?.packagingDzd ?? 0))}
      />
      <KpiCard label="Dépenses Pub" value={formatDzd(pnl?.adSpendDzd ?? 0)} />
      <KpiCard
        label="Frais Retours"
        value={formatDzd(pnl?.returnFeesDzd ?? 0)}
      />
      <KpiCard
        label="Charges Fixes"
        value={formatDzd(pnl?.fixedExpensesDzd ?? 0)}
      />
      <KpiCard
        label="Bénéfice Net"
        value={formatDzd(pnl?.netProfitDzd ?? 0)}
        sublabel={`Marge ${(pnl?.marginPercent ?? 0).toFixed(1)}%`}
      />
    </div>
  );
}
