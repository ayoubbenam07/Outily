"use client";

import { cn, formatDzd } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n/useTranslation";
import type { ProductBundle } from "@/types/api.types";

interface BundleSelectorProps {
  basePriceDzd: number;
  bundles: ProductBundle[];
  selectedBundleId: string | null;
  onSelect: (bundleId: string | null) => void;
}

export function BundleSelector({
  basePriceDzd,
  bundles,
  selectedBundleId,
  onSelect,
}: BundleSelectorProps) {
  const { lang, t } = useTranslation();
  const sorted = [...bundles].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-2">
      {/* Default 1-Unit Option */}
      <button
        type="button"
        suppressHydrationWarning
        onClick={() => onSelect(null)}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-start transition-colors sm:p-3.5",
          selectedBundleId === null
            ? "border-[1.5px] border-[#111111] bg-[#F9FAFB]"
            : "border-[#E4E4E7] bg-white hover:border-[#A1A1AA]"
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <span
            className={cn(
              "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
              selectedBundleId === null
                ? "border-[#111111] bg-[#111111]"
                : "border-[#A1A1AA]"
            )}
          >
            {selectedBundleId === null && (
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#111111] sm:text-sm">
              {t.cod.unitSingle}
            </p>
          </div>
        </div>
        <span className="shrink-0 whitespace-nowrap text-[13px] font-semibold text-[#111111] tabular-nums sm:text-sm">
          {formatDzd(basePriceDzd)}
        </span>
      </button>

      {/* Bundle Options */}
      {sorted.map((bundle) => {
        const active = selectedBundleId === bundle.id;
        const label =
          lang === "ar" && bundle.labelAr ? bundle.labelAr : bundle.labelFr;

        return (
          <button
            key={bundle.id}
            type="button"
            suppressHydrationWarning
            onClick={() => onSelect(bundle.id)}
            className={cn(
              "relative flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-start transition-colors sm:p-3.5",
              active
                ? "border-[1.5px] border-[#111111] bg-[#F9FAFB]"
                : "border-[#E4E4E7] bg-white hover:border-[#A1A1AA]"
            )}
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <span
                className={cn(
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                  active
                    ? "border-[#111111] bg-[#111111]"
                    : "border-[#A1A1AA]"
                )}
              >
                {active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <p className="text-[13px] font-semibold leading-snug text-[#111111] sm:text-sm">
                    {label}
                  </p>
                  {bundle.isPopular && (
                    <span className="shrink-0 rounded-full bg-[#111111] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white sm:text-[10px]">
                      {t.cod.popular}
                    </span>
                  )}
                </div>
                {(bundle.freeStopDesk || bundle.freeHome) && (
                  <p className="mt-0.5 text-[11px] font-medium text-[#52525B]">
                    {bundle.freeHome
                      ? "Livraison domicile offerte"
                      : "Livraison bureau offerte"}
                  </p>
                )}
              </div>
            </div>
            <span className="shrink-0 whitespace-nowrap text-[13px] font-semibold text-[#111111] tabular-nums sm:text-sm">
              {formatDzd(bundle.priceDzd)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
