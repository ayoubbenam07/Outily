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
    <div className="space-y-2.5">
      {/* Default 1-Unit Option */}
      <button
        type="button"
        suppressHydrationWarning
        onClick={() => onSelect(null)}
        className={cn(
          "flex w-full items-center justify-between rounded-xl border p-3.5 text-start transition-colors",
          selectedBundleId === null
            ? "border-[1.5px] border-[#111111] bg-[#F9FAFB]"
            : "border-[#E4E4E7] bg-white hover:border-[#A1A1AA]"
        )}
      >
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "flex h-4 w-4 items-center justify-center rounded-full border",
              selectedBundleId === null
                ? "border-[#111111] bg-[#111111]"
                : "border-[#A1A1AA]"
            )}
          >
            {selectedBundleId === null && (
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
            )}
          </span>
          <div>
            <p className="text-sm font-semibold text-[#111111]">
              {t.cod.unitSingle}
            </p>
          </div>
        </div>
        <span className="text-sm font-semibold text-[#111111] tabular-nums">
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
              "relative flex w-full items-center justify-between rounded-xl border p-3.5 text-start transition-colors",
              active
                ? "border-[1.5px] border-[#111111] bg-[#F9FAFB]"
                : "border-[#E4E4E7] bg-white hover:border-[#A1A1AA]"
            )}
          >
            <div className="flex items-center gap-3">
              <span
                className={cn(
                  "flex h-4 w-4 items-center justify-center rounded-full border",
                  active
                    ? "border-[#111111] bg-[#111111]"
                    : "border-[#A1A1AA]"
                )}
              >
                {active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-[#111111]">
                    {label}
                  </p>
                  {bundle.isPopular && (
                    <span className="rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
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
            <span className="text-sm font-semibold text-[#111111] tabular-nums">
              {formatDzd(bundle.priceDzd)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
