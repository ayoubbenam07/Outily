"use client";

import Link from "next/link";
import {
  ArrowRight,
  Car,
  CheckCircle2,
  Compass,
  Home,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { EssentialsRow } from "@/components/store/EssentialsRow";
import {
  BentoTile,
  FadeIn,
  StaggerGrid,
} from "@/components/shared/MotionPrimitives";
import { useTranslation } from "@/lib/i18n/useTranslation";
import type { Product } from "@/types/api.types";

const TRUST_ICONS = [Truck, PackageCheck, ShieldCheck, RefreshCw];
const USECASE_ICONS = [Compass, Car, Home];

const REVIEWS = [
  {
    name: "Karim B.",
    wilaya: "Alger (16)",
    product: "Lampe Zoom Télescopique",
    quote:
      "Qualité du corps en aluminium impeccable, faisceau très puissant la nuit. Livrée en 24h au bureau.",
  },
  {
    name: "Yacine M.",
    wilaya: "Oran (31)",
    product: "Pack x2 Lampe Zoom",
    quote:
      "J'ai pu tester la lampe devant le livreur avant de payer. Parfait pour la voiture et les sorties en montagne.",
  },
  {
    name: "Sofiane R.",
    wilaya: "Sétif (19)",
    product: "Lanterne Bivouac USB-C",
    quote:
      "Autonomie réelle excellente pendant notre camping à Tikjda. Je recommande vivement Outily.",
  },
];

export function HomeClient({ products }: { products: Product[] }) {
  const { t } = useTranslation();

  return (
    <div className="bg-white">
      {/* 1. Attio-style Centered Hero */}
      <section className="bg-light-grid border-b border-[#E4E4E7] py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 text-center md:px-8">
          <FadeIn>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-[#52525B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
              {t.hero.eyebrow}
            </span>
            <h1 className="mx-auto mt-5 max-w-3xl text-[26px] font-bold tracking-[-0.03em] leading-[1.1] text-[#111111] sm:mt-6 sm:text-[34px] md:text-[52px]">
              {t.hero.title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-[1.6] text-[#52525B] sm:mt-5 md:text-base">
              {t.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/catalogue"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#111111] px-6 text-sm font-medium text-white transition-colors hover:bg-[#27272A]"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
              <Link
                href="/packs"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-6 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F9FAFB]"
              >
                {t.hero.ctaSecondary}
              </Link>
            </div>
          </FadeIn>

          {/* Wide Studio Hero Showcase Bento Card */}
          <FadeIn delay={0.12} className="mt-12">
            <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-3 md:p-4">
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E4E4E7] bg-white p-6 md:grid-cols-12 md:items-center md:p-8">
                <div className="md:col-span-7 text-start space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F5] px-2.5 py-1 text-[11px] font-medium text-[#111111]">
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Contrôle qualité Alger · Expédition 24–72h
                  </span>
                  <h2 className="text-lg font-bold tracking-[-0.02em] text-[#111111] sm:text-xl md:text-2xl">
                    Éclairage tactique, bivouac &amp; outils d&apos;urgence
                  </h2>
                  <p className="text-sm text-[#52525B]">
                    Chaque produit est allumé, testé et emballé avant départ vers
                    les 58 wilayas. Payez uniquement à la réception.
                  </p>
                </div>
                <div className="md:col-span-5 grid grid-cols-2 gap-3 text-start">
                  <div className="rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-4">
                    <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#52525B]">
                      Wilayas
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#111111] tabular-nums">
                      58 / 58
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-4">
                    <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#52525B]">
                      Satisfaction
                    </p>
                    <p className="mt-1 text-2xl font-bold text-[#111111] tabular-nums">
                      4.9 / 5
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 2. 4-Column Bordered Trust Bar */}
      <section className="border-b border-[#E4E4E7]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-[#E4E4E7] md:grid-cols-4 md:divide-y-0">
          {t.trust.map((item, idx) => {
            const Icon = TRUST_ICONS[idx] ?? ShieldCheck;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 px-5 py-6 md:px-6"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#F9FAFB] text-[#111111]">
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#111111] md:text-sm">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#52525B]">{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Touché-style LES ESSENTIELS Row */}
      <EssentialsRow products={products} />

      {/* 4. 3-Column Use-Case Bento Grid */}
      <section className="border-b border-[#E4E4E7] py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <FadeIn className="mb-10 max-w-xl">
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
              {t.useCases.eyebrow}
            </p>
            <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.02em] leading-[1.15] text-[#111111] md:text-[32px]">
              {t.useCases.title}
            </h2>
          </FadeIn>

          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {t.useCases.items.map((uc, idx) => {
              const Icon = USECASE_ICONS[idx] ?? Compass;
              return (
                <Link key={uc.slug} href={`/catalogue?useCase=${uc.slug}`}>
                  <BentoTile className="h-full flex flex-col justify-between min-h-[200px]">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#F9FAFB] text-[#111111]">
                        <Icon className="h-5 w-5" strokeWidth={1.5} />
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-[#A1A1AA]"
                        strokeWidth={1.5}
                      />
                    </div>
                    <div className="mt-8">
                      <h3 className="text-lg font-semibold text-[#111111]">
                        {uc.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#52525B]">
                        {uc.subtitle}
                      </p>
                    </div>
                  </BentoTile>
                </Link>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 5. Verified Buyer Reviews Strip */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <FadeIn className="mb-10">
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
              {t.reviews.eyebrow}
            </p>
            <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.02em] text-[#111111] md:text-[32px]">
              {t.reviews.title}
            </h2>
          </FadeIn>

          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {REVIEWS.map((rev) => (
              <BentoTile key={rev.name} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-0.5 text-[#111111]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 fill-[#111111]"
                        strokeWidth={1.5}
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#111111]">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-6 border-t border-[#E4E4E7] pt-4 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#111111]">{rev.name}</span>
                  <span className="text-[#52525B]">{rev.wilaya}</span>
                </div>
              </BentoTile>
            ))}
          </StaggerGrid>
        </div>
      </section>
    </div>
  );
}
