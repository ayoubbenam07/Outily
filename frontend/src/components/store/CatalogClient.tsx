"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { storeApi } from "@/lib/api/store.api";
import { queryKeys } from "@/lib/queryKeys";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/api.types";

const CATEGORIES = [
  { value: "", label: "Tout" },
  { value: "eclairage", label: "Éclairage" },
  { value: "camping", label: "Camping" },
  { value: "outils", label: "Outils & Auto" },
  { value: "packs", label: "Packs" },
];

const USE_CASES = [
  { value: "", label: "Tous les usages" },
  { value: "randonnee", label: "Randonnée & Bivouac" },
  { value: "auto", label: "Urgence Auto" },
  { value: "maison", label: "Maison & Coupures" },
];

export function CatalogClient({
  initialProducts,
}: {
  initialProducts: Product[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const category = searchParams.get("cat") || "";
  const useCase = searchParams.get("useCase") || "";
  const search = searchParams.get("search") || "";
  const sort =
    (searchParams.get("sort") as "popular" | "price_asc" | "price_desc" | "newest") ||
    "popular";

  const [searchInput, setSearchInput] = React.useState(search);

  React.useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.store.products({ category, useCase, search, sort }),
    queryFn: () =>
      storeApi.listProducts({
        category: category || undefined,
        useCase: useCase || undefined,
        search: search || undefined,
        sort,
        limit: 48,
      }),
    initialData:
      !category && !useCase && !search && sort === "popular"
        ? { items: initialProducts, meta: undefined }
        : undefined,
  });

  const updateFilter = (key: string, val: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (val) {
      params.set(key, val);
    } else {
      params.delete(key);
    }
    router.push(`/catalogue?${params.toString()}`);
  };

  const resetAll = () => {
    setSearchInput("");
    router.push("/catalogue");
  };

  const hasActiveFilters = Boolean(category || useCase || search || sort !== "popular");
  const products = data?.items ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#E4E4E7] pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#52525B]">
            CATALOGUE OUTILY
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-[-0.03em] text-[#111111] sm:text-3xl">
            {useCase === "randonnee"
              ? "Randonnée & Bivouac"
              : useCase === "auto"
                ? "Urgence Auto"
                : useCase === "maison"
                  ? "Maison & Coupures"
                  : "Tous nos produits"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Inline Search */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateFilter("search", searchInput.trim());
            }}
            className="relative w-full sm:w-64"
          >
            <Search
              className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A1A1AA]"
              strokeWidth={1.5}
            />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Rechercher un produit..."
              className="h-9 ps-8 text-xs"
            />
          </form>

          {/* Sort */}
          <div className="w-44">
            <Select
              value={sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              className="h-9 text-xs"
            >
              <option value="popular">Populaires</option>
              <option value="newest">Nouveautés</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </Select>
          </div>
        </div>
      </div>

      {/* Filter Bar: Categories + Use Cases */}
      <div className="mt-5 flex flex-col gap-3 border-b border-[#E4E4E7] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="me-1 inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.06em] text-[#A1A1AA]">
            <SlidersHorizontal className="h-3 w-3" strokeWidth={1.5} />
            Catégorie:
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              suppressHydrationWarning
              onClick={() => updateFilter("cat", cat.value)}
              className={cn(
                "rounded-full border px-3.5 py-1 text-xs font-medium transition-colors",
                category === cat.value
                  ? "border-[#111111] bg-[#111111] text-white"
                  : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {USE_CASES.map((uc) => (
              <button
                key={uc.value}
                type="button"
                suppressHydrationWarning
                onClick={() => updateFilter("useCase", uc.value)}
                className={cn(
                  "rounded-full border px-3 py-1 text-[11px] font-medium transition-colors",
                  useCase === uc.value
                    ? "border-[#111111] bg-[#F4F4F5] text-[#111111]"
                    : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#111111]"
                )}
              >
                {uc.label}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              suppressHydrationWarning
              onClick={resetAll}
              className="inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] px-2.5 py-1 text-[11px] font-medium text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
            >
              <X className="h-3 w-3" strokeWidth={1.5} />
              <span>Réinitialiser</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-4 flex items-center justify-between text-xs text-[#52525B]">
        <span className="tabular-nums">
          {products.length} produit{products.length > 1 ? "s" : ""} trouvé
          {products.length > 1 ? "s" : ""}
        </span>
      </div>

      {/* Product Grid */}
      <div className="mt-6">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-square w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            title="Aucun produit trouvé"
            description="Essayez de modifier vos filtres ou votre recherche."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
