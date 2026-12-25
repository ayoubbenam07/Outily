import type { Metadata } from "next";
import { fetchStoreProductsServer } from "@/lib/api/store.api";
import { HomeClient } from "@/components/store/HomeClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Outily — Équipement outdoor & utilitaire",
  description:
    "Lampes tactiques, bivouac et outils testés en Algérie. Livraison 24–72h dans les 58 wilayas, paiement à la livraison.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Outily — Équipement outdoor & utilitaire",
    description:
      "Lampes tactiques, bivouac et outils testés en Algérie. Livraison 24–72h dans les 58 wilayas, paiement à la livraison.",
  },
};

export default async function StoreHomePage() {
  const { items: products } = await fetchStoreProductsServer({
    sort: "popular",
    limit: 8,
  });

  return <HomeClient products={products} />;
}
