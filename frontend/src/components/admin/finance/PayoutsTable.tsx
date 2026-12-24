import { StatusPill } from "@/components/shared/StatusPill";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatDateFr, formatDzd } from "@/lib/utils";
import type { CarrierPayout } from "@/types/api.types";

export function PayoutsTable({ payouts }: { payouts: CarrierPayout[] }) {
  if (payouts.length === 0) {
    return (
      <EmptyState
        title="Aucun versement enregistré"
        description="Suivez ici les virements CCP/Banque des transporteurs."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E4E4E7] bg-[#F9FAFB] text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
            <tr>
              <th className="px-4 py-3">Transporteur</th>
              <th className="px-4 py-3">Période</th>
              <th className="px-4 py-3 text-right">Attendu</th>
              <th className="px-4 py-3 text-right">Reçu</th>
              <th className="px-4 py-3 text-right">Écart</th>
              <th className="px-4 py-3">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E4E7]">
            {payouts.map((p) => {
              const diff = p.receivedDzd - p.expectedDzd;
              return (
                <tr key={p.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-4 py-3 font-semibold text-[#111111]">
                    {p.carrierName}
                  </td>
                  <td className="px-4 py-3 text-[#52525B]">
                    {formatDateFr(p.periodStart)} → {formatDateFr(p.periodEnd)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatDzd(p.expectedDzd)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">
                    {formatDzd(p.receivedDzd)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {formatDzd(diff)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={p.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
