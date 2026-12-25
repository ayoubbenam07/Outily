"use client";

import Link from "next/link";
import { ArrowRight, Flashlight } from "lucide-react";
import { FadeIn } from "@/components/shared/MotionPrimitives";
import { useTranslation } from "@/lib/i18n/useTranslation";

export function DarkDemoBand() {
  const { t } = useTranslation();

  return (
    <section className="bg-dark-pinstripes relative overflow-hidden border-b border-[#E4E4E7] py-20 text-white md:py-28">
      {/* Subtle radial spotlight beam */}
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto h-[420px] w-[720px] rounded-full opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <FadeIn className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-[#E4E4E7]">
              <Flashlight className="h-3.5 w-3.5" strokeWidth={1.5} />
              {t.nightBand.eyebrow}
            </span>
            <h2 className="text-2xl font-bold tracking-[-0.03em] leading-[1.1] sm:text-[30px] md:text-[44px]">
              {t.nightBand.title}
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-[#A1A1AA] sm:text-[15px]">
              {t.nightBand.subtitle}
            </p>
            <div className="pt-2">
              <Link
                href="/catalogue?cat=eclairage"
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#F4F4F5]"
              >
                <span>{t.nightBand.cta}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
            </div>
          </FadeIn>

          {/* Bento Beam Comparison Cards */}
          <FadeIn delay={0.12} className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/15 bg-white/[0.03] p-5 backdrop-blur-sm">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
                  Mode Spot
                </p>
                <p className="mt-2 text-2xl font-bold tabular-nums">300 m</p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Faisceau concentré longue portée
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/[0.03] p-5 backdrop-blur-sm">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
                  Autonomie
                </p>
                <p className="mt-2 text-2xl font-bold tabular-nums">8–12 h</p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  Batterie Li-ion rechargeable USB-C
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-white/15 bg-white/[0.03] p-5 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
                      Étanchéité &amp; Châssis
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      Alliage d&apos;aluminium aéronautique · Norme IPX6
                    </p>
                  </div>
                  <span className="rounded-full border border-white/20 px-3 py-1 text-xs font-medium tabular-nums">
                    Testé à Alger
                  </span>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
