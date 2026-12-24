"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Check, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusPill } from "@/components/shared/StatusPill";
import { storeApi, type TrackOrderResponse } from "@/lib/api/store.api";
import { getApiErrorMessage } from "@/lib/api/client";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { cn, formatDateFr, formatDzd } from "@/lib/utils";
import type { OrderStatus } from "@/types/api.types";

function getStepIndex(status: OrderStatus): number {
  if (status === "NEW") return 0;
  if (
    status === "ATTEMPT_1" ||
    status === "ATTEMPT_2" ||
    status === "ATTEMPT_3" ||
    status === "CALLBACK_SCHEDULED"
  ) {
    return 1;
  }
  if (status === "CONFIRMED") return 2;
  if (
    status === "SHIPPED" ||
    status === "IN_TRANSIT" ||
    status === "AT_DESK" ||
    status === "OUT_FOR_DELIVERY"
  ) {
    return 3;
  }
  if (status === "DELIVERED") return 4;
  return -1;
}

function SuiviContent() {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const [refInput, setRefInput] = React.useState(searchParams.get("ref") || "");
  const [phoneInput, setPhoneInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<TrackOrderResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refInput.trim() || !phoneInput.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await storeApi.trackOrder(
        refInput.trim().replace(/^#/, ""),
        phoneInput.trim()
      );
      setResult(data);
    } catch (err) {
      setError(getApiErrorMessage(err, t.track.notFound));
    } finally {
      setLoading(false);
    }
  };

  const activeStep = result ? getStepIndex(result.status) : -1;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 md:py-24">
      <div className="space-y-2 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
          OUTILY TRACKING
        </p>
        <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#111111]">
          {t.track.title}
        </h1>
        <p className="text-sm text-[#52525B]">{t.track.subtitle}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-2xl border border-[#E4E4E7] bg-white p-6 space-y-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
              {t.track.refLabel}
            </label>
            <Input
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder={t.track.refPlaceholder}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#52525B]">
              {t.track.phoneLabel}
            </label>
            <Input
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder={t.track.phonePlaceholder}
              dir="ltr"
              required
            />
          </div>
        </div>
        <Button type="submit" loading={loading} className="w-full">
          <Search className="h-4 w-4" strokeWidth={1.5} />
          <span>{t.track.search}</span>
        </Button>
      </form>

      {error && (
        <div className="mt-6 rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-4 text-center text-sm text-[#52525B]">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-2xl border border-[#E4E4E7] bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] pb-4">
            <div>
              <p className="text-xs text-[#52525B]">Commande</p>
              <p className="text-lg font-bold text-[#111111] tabular-nums">
                #{result.reference}
              </p>
            </div>
            <StatusPill status={result.status} />
          </div>

          {/* 5-step Monochrome Stepper */}
          {activeStep >= 0 && (
            <div className="grid grid-cols-5 gap-2">
              {t.track.steps.map((stepLabel, idx) => {
                const done = idx <= activeStep;
                return (
                  <div key={stepLabel} className="flex flex-col items-center text-center">
                    <div
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold",
                        done
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[#E4E4E7] bg-[#F9FAFB] text-[#A1A1AA]"
                      )}
                    >
                      {done ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={2} />
                      ) : (
                        idx + 1
                      )}
                    </div>
                    <span
                      className={cn(
                        "mt-2 text-[11px] font-medium leading-tight",
                        done ? "text-[#111111]" : "text-[#A1A1AA]"
                      )}
                    >
                      {stepLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#52525B]">Destination</span>
              <span className="font-medium text-[#111111]">
                {result.wilayaNameFr || `Wilaya ${result.wilayaCode}`} ·{" "}
                {result.commune}
              </span>
            </div>
            {result.carrierName && (
              <div className="flex justify-between">
                <span className="text-[#52525B]">Transporteur</span>
                <span className="font-medium text-[#111111]">
                  {result.carrierName}
                  {result.trackingCode ? ` (${result.trackingCode})` : ""}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#52525B]">Date</span>
              <span className="font-medium text-[#111111]">
                {formatDateFr(result.createdAt)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E4E4E7] pt-2 text-sm font-bold text-[#111111]">
              <span>Total COD</span>
              <span className="tabular-nums">{formatDzd(result.totalDzd)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SuiviPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-12 text-center text-sm text-[#52525B]">
          Chargement...
        </div>
      }
    >
      <SuiviContent />
    </React.Suspense>
  );
}
