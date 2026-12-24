import type { Metadata } from "next";
import { fetchStoreProductsServer } from "@/lib/api/store.api";
import { PacksClient } from "@/components/store/PacksClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Packs & Offres",
  description:
    "Découvrez nos packs et offres duo/trio avec livraison dans les 58 wilayas d'Algérie.",
};

export default async function PacksPage() {
  const { items } = await fetchStoreProductsServer({
    sort: "popular",
    limit: 50,
  });

  return <PacksClient products={items} />;
}
