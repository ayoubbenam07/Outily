"use client";

import Link from "next/link";
import { ArrowRight, Package, ShoppingBag } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { BentoTile, FadeIn, StaggerGrid } from "@/components/shared/MotionPrimitives";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/useCartStore";
import { useTranslation } from "@/lib/i18n/useTranslation";
import { formatDzd } from "@/lib/utils";
import type { Product, ProductBundle } from "@/types/api.types";

interface PackOffer {
  product: Product;
  bundle: ProductBundle;
}

export function PacksClient({ products }: { products: Product[] }) {
  const { lang } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);

  const packProducts = products.filter((p) => p.category === "packs");

  const bundleOffers: PackOffer[] = products.flatMap((product) =>
    (product.bundles ?? [])
      .filter((b) => b.quantity > 1)
      .map((bundle) => ({ product, bundle }))
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16 space-y-16">
      {/* Header */}
      <FadeIn className="border-b border-[#E4E4E7] pb-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-[#F9FAFB] px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-[#52525B]">
          <Package className="h-3.5 w-3.5 text-[#111111]" strokeWidth={1.5} />
          OFFRES GROUPÉES &amp; ÉCONOMIES
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-[#111111] md:text-4xl">
          Packs Outily
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#52525B]">
          Commandez en pack pour profiter de tarifs réduits et de la livraison
          offerte sur les offres sélectionnées.
        </p>
      </FadeIn>

      {/* Dedicated Pack Products */}
      {packProducts.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#111111]">
            Coffrets &amp; Kits complets
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {packProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Multi-Unit Bundle Offers */}
      {bundleOffers.length > 0 && (
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#111111]">
              Offres Duo &amp; Multi-unités
            </h2>
            <p className="mt-1 text-xs text-[#52525B]">
              Économisez en prenant 2 unités ou plus sur nos meilleures ventes.
            </p>
          </div>

          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {bundleOffers.map(({ product, bundle }) => {
              const images = Array.isArray(product.imagesJson)
                ? product.imagesJson
                : [];
              const mainImg =
                images.find((i) => !i.isDarkDemo)?.url ||
                images[0]?.url ||
                product.primaryImage?.url ||
                "";
              const title =
                lang === "ar" && product.titleAr
                  ? product.titleAr
                  : product.titleFr;
              const bundleLabel =
                lang === "ar" && bundle.labelAr
                  ? bundle.labelAr
                  : bundle.labelFr;

              return (
                <BentoTile
                  key={bundle.id}
                  className="flex flex-col justify-between gap-5"
                >
                  <div className="flex items-start gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]">
                      {mainImg && (
                        <img
                          src={mainImg}
                          alt={title}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {bundle.isPopular && (
                          <span className="rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                            POPULAIRE
                          </span>
                        )}
                        {(bundle.freeStopDesk || bundle.freeHome) && (
                          <span className="rounded-full bg-[#F4F4F5] px-2 py-0.5 text-[10px] font-medium text-[#111111]">
                            {bundle.freeHome
                              ? "Livraison domicile offerte"
                              : "Livraison bureau offerte"}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-[#111111] line-clamp-2">
                        {title}
                      </h3>
                      <p className="text-xs font-medium text-[#52525B]">
                        {bundleLabel}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E4E4E7] pt-4">
                    <span className="text-lg font-bold text-[#111111] tabular-nums">
                      {formatDzd(bundle.priceDzd)}
                    </span>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          addItem({
                            productId: product.id,
                            slug: product.slug,
                            titleFr: product.titleFr,
                            titleAr: product.titleAr,
                            image: mainImg,
                            bundleId: bundle.id,
                            bundleLabelFr: bundle.labelFr,
                            bundleLabelAr: bundle.labelAr,
                            bundleUnits: bundle.quantity,
                            unitPriceDzd: bundle.priceDzd,
                            freeStopDesk: bundle.freeStopDesk,
                            freeHome: bundle.freeHome,
                          })
                        }
                      >
                        <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Ajouter</span>
                      </Button>

                      <Link
                        href={`/produits/${product.slug}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E4E4E7] px-2.5 text-xs font-medium text-[#111111] hover:bg-[#F9FAFB]"
                      >
                        <span>Voir</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </Link>
                    </div>
                  </div>
                </BentoTile>
              );
            })}
          </StaggerGrid>
        </section>
      )}

      {packProducts.length === 0 && bundleOffers.length === 0 && (
        <EmptyState
          icon={<Package className="h-5 w-5" strokeWidth={1.5} />}
          title="Aucun pack disponible pour le moment"
          description="Consultez notre catalogue complet pour découvrir tous nos produits."
          action={
            <Link
              href="/catalogue"
              className="inline-flex h-9 items-center rounded-lg bg-[#111111] px-4 text-xs font-medium text-white"
            >
              Voir le catalogue
            </Link>
          }
        />
      )}
    </div>
  );
}
