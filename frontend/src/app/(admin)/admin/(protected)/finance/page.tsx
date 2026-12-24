"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { RoleGuard } from "@/components/admin/RoleGuard";
import { PnlSummaryStrip } from "@/components/admin/finance/PnlSummaryStrip";
import { AdSpendForm } from "@/components/admin/finance/AdSpendForm";
import { PayoutsTable } from "@/components/admin/finance/PayoutsTable";
import { Tabs } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { financeApi } from "@/lib/api/finance.api";
import { queryKeys } from "@/lib/queryKeys";
import { formatDateFr, formatDzd } from "@/lib/utils";

export default function AdminFinancePage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = React.useState("ads");
  const [expDesc, setExpDesc] = React.useState("");
  const [expAmount, setExpAmount] = React.useState("");

  const { data: pnl } = useQuery({
    queryKey: queryKeys.admin.financePnl(),
    queryFn: () => financeApi.getPnl(),
  });

  const { data: adSpend = [] } = useQuery({
    queryKey: queryKeys.admin.adSpend(),
    queryFn: financeApi.listAdSpend,
  });

  const { data: payouts = [] } = useQuery({
    queryKey: queryKeys.admin.payouts(),
    queryFn: financeApi.listPayouts,
  });

  const { data: expenses = [] } = useQuery({
    queryKey: queryKeys.admin.expenses(),
    queryFn: financeApi.listExpenses,
  });

  const deleteAdMutation = useMutation({
    mutationFn: financeApi.deleteAdSpend,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.adSpend() });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.financePnl() });
    },
  });

  const createExpMutation = useMutation({
    mutationFn: () =>
      financeApi.createExpense({
        date: new Date().toISOString().slice(0, 10),
        category: "OTHER",
        description: expDesc.trim(),
        amountDzd: Number(expAmount),
      }),
    onSuccess: () => {
      setExpDesc("");
      setExpAmount("");
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.expenses() });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.financePnl() });
    },
  });

  return (
    <RoleGuard requireAdmin>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#111111]">
            Finances &amp; P&amp;L Réel COD
          </h1>
          <p className="text-xs text-[#52525B]">
            Rentabilité nette après COGS, publicité, retours et charges fixes.
          </p>
        </div>

        <PnlSummaryStrip pnl={pnl} />

        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { value: "ads", label: "Journal Pub", count: adSpend.length },
            {
              value: "payouts",
              label: "Versements Transporteurs",
              count: payouts.length,
            },
            {
              value: "expenses",
              label: "Dépenses Fixes",
              count: expenses.length,
            },
          ]}
        />

        {tab === "ads" && (
          <div className="space-y-4">
            <AdSpendForm />
            <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E4E4E7] bg-[#F9FAFB] text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Plateforme</th>
                    <th className="px-4 py-3 text-right">Devise</th>
                    <th className="px-4 py-3 text-right">Taux</th>
                    <th className="px-4 py-3 text-right">Total DZD</th>
                    <th className="px-4 py-3 text-right" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7]">
                  {adSpend.map((log) => (
                    <tr key={log.id} className="hover:bg-[#F9FAFB]">
                      <td className="px-4 py-3">{formatDateFr(log.date)}</td>
                      <td className="px-4 py-3 font-medium">{log.platform}</td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {log.amountForeign} {log.currency}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {log.exchangeRate}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">
                        {formatDzd(log.amountDzd)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => deleteAdMutation.mutate(log.id)}
                          className="text-[#A1A1AA] hover:text-[#EF4444]"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "payouts" && <PayoutsTable payouts={payouts} />}

        {tab === "expenses" && (
          <div className="space-y-4">
            <Card>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!expDesc.trim() || !expAmount) return;
                  createExpMutation.mutate();
                }}
                className="flex flex-wrap gap-3"
              >
                <Input
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  placeholder="Description (ex: Emballage carton)"
                  className="flex-1"
                />
                <Input
                  type="number"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="Montant DZD"
                  className="w-40"
                />
                <Button type="submit" loading={createExpMutation.isPending}>
                  Ajouter
                </Button>
              </form>
            </Card>

            <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E4E4E7] bg-[#F9FAFB] text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3 text-right">Montant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7]">
                  {expenses.map((exp) => (
                    <tr key={exp.id}>
                      <td className="px-4 py-3">{formatDateFr(exp.date)}</td>
                      <td className="px-4 py-3 font-medium">
                        {exp.description}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">
                        {formatDzd(exp.amountDzd)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
