import * as React from "react";
import { fetchStoreProductsServer } from "@/lib/api/store.api";
import { CatalogClient } from "@/components/store/CatalogClient";

export const revalidate = 60;

export default async function CatalogPage() {
  const { items } = await fetchStoreProductsServer({
    sort: "popular",
    limit: 24,
  });

  return (
    <React.Suspense fallback={<div className="p-12 text-center text-sm text-[#52525B]">Chargement...</div>}>
      <CatalogClient initialProducts={items} />
    </React.Suspense>
  );
}
