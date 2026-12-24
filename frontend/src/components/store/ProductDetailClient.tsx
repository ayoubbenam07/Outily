"use client";

import * as React from "react";
import { ShoppingBag, Star } from "lucide-react";
import { ProductGallery } from "@/components/store/ProductGallery";
import { BundleSelector } from "@/components/store/BundleSelector";
import { CodOrderForm } from "@/components/store/CodOrderForm";
import { StickyMobileCta } from "@/components/store/StickyMobileCta";
import { SpecBentoGrid } from "@/components/store/SpecBentoGrid";
import { PriceDzd } from "@/components/shared/PriceDzd";
import { useCartStore } from "@/stores/useCartStore";
import { useStoreUiStore } from "@/stores/useStoreUiStore";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { getStoredUtm, trackViewContent } from "@/lib/metaPixel";
import type { Product, WilayaRate } from "@/types/api.types";

interface ProductDetailClientProps {
  product: Product;
  wilayas: WilayaRate[];
}

export function ProductDetailClient({
  product,
  wilayas,
}: ProductDetailClientProps) {
  const { lang, t } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);
  const setAdFocusActive = useStoreUiStore((s) => s.setAdFocusActive);

  const bundles = React.useMemo(
    () => product.bundles ?? [],
    [product.bundles]
  );
  const colorVariants = React.useMemo(
    () =>
      (Array.isArray(product.specsJson) ? product.specsJson : []).filter(
        (s) => s.type === "color"
      ),
    [product.specsJson]
  );
  const [selectedColor, setSelectedColor] = React.useState<string | null>(
    colorVariants[0]?.value ?? null
  );
  const popularBundle = bundles.find((b) => b.isPopular) ?? null;

  const [selectedBundleId, setSelectedBundleId] = React.useState<string | null>(
    popularBundle ? popularBundle.id : null
  );

  const selectedBundle =
    bundles.find((b) => b.id === selectedBundleId) ?? null;

  const images = Array.isArray(product.imagesJson) ? product.imagesJson : [];
  const mainImg = images.find((i) => !i.isDarkDemo)?.url || images[0]?.url || "";

  const title =
    lang === "ar" && product.titleAr ? product.titleAr : product.titleFr;
  const description =
    lang === "ar" && product.descriptionAr
      ? product.descriptionAr
      : product.descriptionFr;

  const activePriceDzd = selectedBundle
    ? selectedBundle.priceDzd
    : product.priceDzd;

  // Activate Ad-Focus Mode if product.adFocusMode && utm_source is present
  React.useEffect(() => {
    const utm = getStoredUtm();
    const hasUtmSource =
      Boolean(utm.utmSource) ||
      (typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).has("utm_source"));

    if (product.adFocusMode && hasUtmSource) {
      setAdFocusActive(true);
    }
    return () => setAdFocusActive(false);
  }, [product.adFocusMode, setAdFocusActive]);

  // Fire Meta Pixel ViewContent on mount
  React.useEffect(() => {
    trackViewContent({
      contentId: product.id,
      contentName: product.titleFr,
      valueDzd: product.priceDzd,
    });
  }, [product.id, product.titleFr, product.priceDzd]);

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      titleFr: product.titleFr,
      titleAr: product.titleAr,
      image: mainImg,
      bundleId: selectedBundle?.id ?? null,
      bundleLabelFr: selectedBundle?.labelFr ?? null,
      bundleLabelAr: selectedBundle?.labelAr ?? null,
      bundleUnits: selectedBundle?.quantity ?? 1,
      unitPriceDzd: activePriceDzd,
      freeStopDesk: selectedBundle?.freeStopDesk ?? false,
      freeHome: selectedBundle?.freeHome ?? false,
    });
  };

  return (
    <div className="bg-white">
      {/* Above-the-fold 55/45 split */}
      <section className="border-b border-[#E4E4E7] py-8 md:py-14">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left 55% (7 cols): Product Gallery */}
            <div className="lg:col-span-7">
              <ProductGallery images={images} title={title} />
            </div>

            {/* Right 45% (5 cols): White Bordered COD Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 space-y-6">
                {/* Header: Title, Rating, Price */}
                <div className="space-y-2 border-b border-[#E4E4E7] pb-5">
                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-[#111111] text-[#111111]"
                          strokeWidth={1.5}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-medium text-[#52525B] tabular-nums">
                      {product.rating.toFixed(1)} ({product.reviewCount} avis)
                    </span>
                  </div>

                  <h1 className="text-2xl font-bold tracking-[-0.02em] text-[#111111]">
                    {title}
                  </h1>

                  <PriceDzd
                    amount={activePriceDzd}
                    compareAt={
                      selectedBundle ? null : product.compareAtDzd ?? null
                    }
                    className="text-2xl font-bold"
                  />

                  {description && (
                    <p className="pt-1 text-sm leading-relaxed text-[#52525B]">
                      {description}
                    </p>
                  )}
                </div>

                {/* Color Variants Selector */}
                {colorVariants.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#52525B]">
                      Couleur :{" "}
                      <span className="text-[#111111]">{selectedColor}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {colorVariants.map((cv, idx) => {
                        const active = selectedColor === cv.value;
                        return (
                          <button
                            key={`${cv.value}-${idx}`}
                            type="button"
                            onClick={() => setSelectedColor(cv.value)}
                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                              active
                                ? "border-[#111111] bg-[#111111] text-white"
                                : "border-[#E4E4E7] bg-white text-[#111111] hover:border-[#111111]"
                            }`}
                          >
                            <span
                              className="h-3 w-3 rounded-full border border-white/30"
                              style={{ backgroundColor: cv.hex || "#111111" }}
                            />
                            <span>{cv.value}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Bundle Selector */}
                {bundles.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#52525B]">
                      Choisissez votre offre
                    </p>
                    <BundleSelector
                      basePriceDzd={product.priceDzd}
                      bundles={bundles}
                      selectedBundleId={selectedBundleId}
                      onSelect={setSelectedBundleId}
                    />
                  </div>
                )}

                {/* Embedded 58-Wilaya COD Form */}
                <div className="space-y-3 pt-1">
                  <div>
                    <h2 className="text-sm font-semibold text-[#111111]">
                      {t.cod.title}
                    </h2>
                    <p className="text-xs text-[#52525B]">{t.cod.subtitle}</p>
                  </div>

                  <CodOrderForm
                    product={product}
                    selectedBundle={selectedBundle}
                    wilayas={wilayas}
                    formId="cod-order-form"
                  />

                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={handleAddToCart}
                    className="flex w-full items-center justify-center gap-2 py-2 text-xs font-medium text-[#52525B] underline-offset-4 hover:text-[#111111] hover:underline"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>{t.cod.addToCart}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Below fold: Specs Bento Grid + Box Contents + FAQ */}
      <section className="border-b border-[#E4E4E7] py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <SpecBentoGrid
            specs={product.specsJson}
            boxContents={product.boxContentsJson}
            faqs={product.faqJson}
          />
        </div>
      </section>

      {/* Sticky Mobile CTA */}
      <StickyMobileCta targetId="cod-order-form" priceDzd={activePriceDzd} />
    </div>
  );
}
