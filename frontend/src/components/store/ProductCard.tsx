"use client";

import * as React from "react";
import Link from "next/link";
import { ShoppingBag, Star } from "lucide-react";
import { formatDzd } from "@/lib/utils";
import { useCartStore } from "@/stores/useCartStore";
import { useTranslation } from "@/lib/i18n/useTranslation";
import type { Product } from "@/types/api.types";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { lang } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);

  const images = Array.isArray(product.imagesJson) ? product.imagesJson : [];
  const mainImg =
    images.find((i) => !i.isDarkDemo)?.url ||
    images[0]?.url ||
    product.primaryImage?.url;
  const darkDemoImg = images.find((i) => i.isDarkDemo)?.url;
  const [hovered, setHovered] = React.useState(false);

  const title =
    lang === "ar" && product.titleAr ? product.titleAr : product.titleFr;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: product.id,
      slug: product.slug,
      titleFr: product.titleFr,
      titleAr: product.titleAr,
      image: mainImg || "",
      bundleId: null,
      bundleLabelFr: null,
      bundleLabelAr: null,
      bundleUnits: 1,
      unitPriceDzd: product.priceDzd,
      freeStopDesk: false,
      freeHome: false,
    });
  };

  return (
    <Link
      href={`/produits/${product.slug}`}
      className="group block"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Square #F4F4F5 Studio Card */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F4F4F5]">
        {mainImg ? (
          <img
            src={hovered && darkDemoImg ? darkDemoImg : mainImg}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-medium text-[#A1A1AA]">
            OUTILY
          </div>
        )}

        {/* Floating circular bag button */}
        <button
          type="button"
          suppressHydrationWarning
          onClick={handleQuickAdd}
          aria-label="Ajouter au panier"
          className="absolute bottom-3 end-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#111111] transition-transform duration-200 hover:scale-105 hover:bg-[#111111] hover:text-white"
        >
          <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* Product metadata */}
      <div className="mt-3 space-y-1">
        <p className="text-sm font-semibold text-[#111111] leading-snug line-clamp-2">
          {title}{" "}
          <span className="font-normal text-[#52525B] tabular-nums">
            — {formatDzd(product.priceDzd)}
          </span>
        </p>

        {/* 5 solid black stars */}
        <div className="flex items-center gap-0.5 text-[#111111]">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Star
              key={idx}
              className="h-3 w-3 fill-[#111111] text-[#111111]"
              strokeWidth={1.5}
            />
          ))}
          {product.reviewCount > 0 && (
            <span className="ms-1 text-[11px] text-[#52525B] tabular-nums">
              ({product.reviewCount})
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
