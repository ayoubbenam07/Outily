"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { ProductFormTabs } from "@/components/admin/products/ProductFormTabs";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { productsApi } from "@/lib/api/products.api";
import { getApiErrorMessage } from "@/lib/api/client";
import { queryKeys } from "@/lib/queryKeys";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { data: product, isLoading, isError, error } = useQuery({
    queryKey: queryKeys.admin.product(id),
    queryFn: () => productsApi.getById(id),
    enabled: Boolean(id),
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/products"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] hover:text-[#111111]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        </Link>
        <div>
          <h1 className="text-xl font-bold tracking-[-0.02em] text-[#111111]">
            {product?.titleFr || "Modifier le produit"}
          </h1>
          <p className="text-xs text-[#52525B]">{product?.sku}</p>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : isError || !product ? (
        <EmptyState
          title="Produit introuvable"
          description={getApiErrorMessage(
            error,
            "Impossible de charger ce produit."
          )}
        />
      ) : (
        <ProductFormTabs initialProduct={product} />
      )}
    </div>
  );
}
