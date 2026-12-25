"use client";

import Link from "next/link";
import { ProductCard } from "./ProductCard";
import { FadeIn, StaggerGrid } from "@/components/shared/MotionPrimitives";
import { useTranslation } from "@/lib/i18n/useTranslation";
import type { Product } from "@/types/api.types";

export function EssentialsRow({ products }: { products: Product[] }) {
  const { t } = useTranslation();
  const topThree = products.slice(0, 3);

  return (
    <section className="border-b border-[#E4E4E7] py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <FadeIn className="mb-8 text-center sm:mb-10">
          <h2 className="text-xl font-semibold uppercase tracking-[0.06em] text-[#111111] sm:text-2xl md:text-[32px]">
            {t.essentials.title}
          </h2>
          <p className="mt-2 text-sm text-[#52525B]">
            {t.essentials.subtitle}
          </p>
        </FadeIn>

        <StaggerGrid className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {/* Card 1: Full-bleed dark editorial proof */}
          <Link
            href="/catalogue"
            className="group relative aspect-square w-full overflow-hidden rounded-xl bg-[#0B0B0C] p-4 flex flex-col justify-end text-white sm:p-6"
          >
            <div className="bg-dark-pinstripes absolute inset-0 opacity-90 transition-transform duration-500 group-hover:scale-105" />
            <div
              className="pointer-events-none absolute -top-12 -end-12 h-48 w-48 rounded-full opacity-25 blur-2xl"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.85) 0%, transparent 70%)",
              }}
            />
            <div className="relative z-10 space-y-2 sm:space-y-3">
              <p className="text-base font-bold leading-tight tracking-[-0.02em] sm:text-xl md:text-2xl">
                {t.essentials.proofTitle}
              </p>
              <span className="inline-block border-b border-white pb-0.5 text-[11px] font-semibold uppercase tracking-[0.1em]">
                {t.essentials.proofCta}
              </span>
            </div>
          </Link>

          {/* Cards 2-4: Studio ProductCards */}
          {topThree.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
