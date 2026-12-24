"use client";

import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { financeApi } from "@/lib/api/finance.api";
import { queryKeys } from "@/lib/queryKeys";
import {
  adSpendSchema,
  type AdSpendFormValues,
} from "@/lib/validators/admin.schemas";
import { formatDzd } from "@/lib/utils";

export function AdSpendForm() {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { isSubmitting },
  } = useForm<AdSpendFormValues>({
    resolver: zodResolver(adSpendSchema),
    defaultValues: {
      date: new Date().toISOString().slice(0, 10),
      platform: "META",
      currency: "USD",
      exchangeRate: 245,
      amountForeign: 20,
    },
  });

  const amountForeign = Number(watch("amountForeign") || 0);
  const exchangeRate = Number(watch("exchangeRate") || 0);
  const previewDzd = Math.round(amountForeign * exchangeRate);

  const mutation = useMutation({
    mutationFn: (v: AdSpendFormValues) =>
      financeApi.createAdSpend({
        date: v.date,
        platform: v.platform,
        campaignName: v.campaignName || undefined,
        amountForeign: v.amountForeign,
        currency: v.currency,
        exchangeRate: v.exchangeRate,
        notes: v.notes || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.adSpend() });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.financePnl() });
      reset();
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Enregistrer une dépense publicitaire</CardTitle>
        <p className="text-xs text-[#52525B]">
          Conversion automatique USD/EUR × Taux marché → DZD
        </p>
      </CardHeader>

      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="grid grid-cols-1 gap-3 md:grid-cols-6 md:items-end"
      >
        <div>
          <label className="mb-1 block text-[11px] font-medium text-[#52525B]">
            Date
          </label>
          <Input type="date" {...register("date")} />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-[#52525B]">
            Plateforme
          </label>
          <Select {...register("platform")}>
            <option value="META">Meta Ads</option>
            <option value="TIKTOK">TikTok Ads</option>
            <option value="OTHER">Autre</option>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-[#52525B]">
            Montant
          </label>
          <Input
            type="number"
            step="0.01"
            {...register("amountForeign", { valueAsNumber: true })}
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-[#52525B]">
            Devise
          </label>
          <Select {...register("currency")}>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="DZD">DZD</option>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-medium text-[#52525B]">
            Taux DZD
          </label>
          <Input
            type="number"
            step="0.5"
            {...register("exchangeRate", { valueAsNumber: true })}
          />
        </div>
        <Button type="submit" loading={isSubmitting || mutation.isPending}>
          Ajouter ({formatDzd(previewDzd)})
        </Button>
      </form>
    </Card>
  );
}
