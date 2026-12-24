"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { BentoTile, FadeIn, StaggerGrid } from "@/components/shared/MotionPrimitives";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { cn } from "@/lib/utils";
import type { ProductFaq, ProductSpec } from "@/types/api.types";

interface SpecBentoGridProps {
  specs?: ProductSpec[] | null;
  boxContents?: string[] | null;
  faqs?: ProductFaq[] | null;
}

export function SpecBentoGrid({
  specs,
  boxContents,
  faqs,
}: SpecBentoGridProps) {
  const { lang } = useTranslation();
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);

  const defaultSpecs: ProductSpec[] = [
    { label: "Portée", value: "300 mètres" },
    { label: "Autonomie", value: "8 à 12 heures" },
    { label: "Recharge", value: "USB-C rapide" },
    { label: "Protection", value: "Étanche IPX6" },
  ];

  const techSpecs = (specs ?? []).filter((s) => s.type !== "color");
  const displaySpecs = techSpecs.length > 0 ? techSpecs : defaultSpecs;

  return (
    <div className="space-y-16">
      {/* Bento Spec Grid */}
      <section>
        <FadeIn className="mb-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
            SPÉCIFICATIONS TECHNIQUES
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#111111]">
            Conçu pour durer
          </h2>
        </FadeIn>

        <StaggerGrid className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {displaySpecs.map((spec, idx) => (
            <BentoTile key={`${spec.label}-${idx}`} className="p-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
                {spec.label}
              </p>
              <p className="mt-2 text-lg font-bold tracking-[-0.01em] text-[#111111] tabular-nums">
                {spec.value}
              </p>
            </BentoTile>
          ))}
        </StaggerGrid>
      </section>

      {/* Box Contents + FAQ Split */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Box Contents */}
        {boxContents && boxContents.length > 0 && (
          <FadeIn className="lg:col-span-5">
            <div className="rounded-xl border border-[#E4E4E7] bg-[#F9FAFB] p-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#A1A1AA]">
                CONTENU DU COFFRET
              </p>
              <ul className="mt-4 space-y-3">
                {boxContents.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-3 text-sm text-[#111111]"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-white">
                      <Check className="h-3 w-3 text-[#111111]" strokeWidth={2} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>
        )}

        {/* FAQ Accordion */}
        {faqs && faqs.length > 0 && (
          <FadeIn
            delay={0.08}
            className={cn(
              boxContents && boxContents.length > 0
                ? "lg:col-span-7"
                : "lg:col-span-12"
            )}
          >
            <div className="rounded-xl border border-[#E4E4E7] bg-white divide-y divide-[#E4E4E7]">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                const q = lang === "ar" && faq.qAr ? faq.qAr : faq.qFr;
                const a = lang === "ar" && faq.aAr ? faq.aAr : faq.aFr;
                return (
                  <div key={idx} className="p-5">
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 text-start"
                    >
                      <span className="text-sm font-semibold text-[#111111]">
                        {q}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 text-[#52525B] transition-transform duration-200",
                          isOpen && "rotate-180"
                        )}
                        strokeWidth={1.5}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
                        {a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </FadeIn>
        )}
      </section>
    </div>
  );
}
