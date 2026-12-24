"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, PhoneCall } from "lucide-react";
import { trackPurchaseOnce } from "@/lib/metaPixel";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { formatDzd } from "@/lib/utils";

interface StoredOrderSummary {
  reference: string;
  totalDzd: number;
  subtotalDzd: number;
  shippingDzd: number;
  customerName?: string;
  wilayaNameFr?: string;
  commune?: string;
  productId?: string;
  productTitle?: string;
}

function MerciContent() {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref") || "";

  const [summary, setSummary] = React.useState<StoredOrderSummary | null>(null);

  React.useEffect(() => {
    if (!ref) return;
    try {
      const raw = sessionStorage.getItem(`outily_order_${ref}`);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredOrderSummary;
        setSummary(parsed);
        trackPurchaseOnce({
          reference: parsed.reference,
          valueDzd: parsed.totalDzd,
          contentIds: parsed.productId ? [parsed.productId] : [],
        });
      }
    } catch {
      // Ignore storage errors
    }
  }, [ref]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 md:py-24">
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E4E4E7] bg-[#F9FAFB] text-[#111111]">
          <CheckCircle2 className="h-6 w-6" strokeWidth={1.5} />
        </div>

        <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F5] px-3 py-1 text-xs font-medium text-[#111111]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
          {t.merci.badge}
        </span>

        <h1 className="mt-4 text-2xl font-bold tracking-[-0.02em] text-[#111111] md:text-3xl">
          {t.merci.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
          {t.merci.subtitle}
        </p>

        {ref && (
          <div className="mt-6 rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-5 text-start space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#52525B]">{t.merci.reference}</span>
              <span className="font-bold text-[#111111] tabular-nums">
                #{ref}
              </span>
            </div>
            {summary?.productTitle && (
              <div className="flex items-center justify-between">
                <span className="text-[#52525B]">Produit</span>
                <span className="font-medium text-[#111111]">
                  {summary.productTitle}
                </span>
              </div>
            )}
            {summary?.wilayaNameFr && (
              <div className="flex items-center justify-between">
                <span className="text-[#52525B]">Destination</span>
                <span className="font-medium text-[#111111]">
                  {summary.wilayaNameFr}
                  {summary.commune ? ` · ${summary.commune}` : ""}
                </span>
              </div>
            )}
            {summary?.totalDzd != null && (
              <div className="flex items-center justify-between border-t border-[#E4E4E7] pt-2.5 font-bold text-[#111111]">
                <span>Total à payer à la livraison</span>
                <span className="tabular-nums">{formatDzd(summary.totalDzd)}</span>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-4 py-3 text-xs text-[#52525B]">
          <PhoneCall className="h-4 w-4 text-[#111111]" strokeWidth={1.5} />
          <span>{t.merci.keepPhone}</span>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={ref ? `/suivi?ref=${encodeURIComponent(ref)}` : "/suivi"}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-[#111111] px-5 text-sm font-medium text-white transition-colors hover:bg-[#27272A]"
          >
            {t.merci.trackOrder}
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-5 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F9FAFB]"
          >
            {t.merci.backHome}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function MerciPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-12 text-center text-sm text-[#52525B]">
          Chargement...
        </div>
      }
    >
      <MerciContent />
    </React.Suspense>
  );
}
