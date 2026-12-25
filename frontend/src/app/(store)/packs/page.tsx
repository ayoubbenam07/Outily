import type { Metadata } from "next";
import { fetchStoreProductsServer } from "@/lib/api/store.api";
import { PacksClient } from "@/components/store/PacksClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Packs & Offres Duo/Trio",
  description:
    "Économisez sur nos packs d'équipement outdoor et éclairage tactique. Livraison 58 wilayas avec paiement à la réception.",
  alternates: {
    canonical: "/packs",
  },
  openGraph: {
    title: "Packs & Offres Duo/Trio | Outily",
    description:
      "Économisez sur nos packs d'équipement outdoor et éclairage tactique. Livraison 58 wilayas avec paiement à la réception.",
  },
};

export default async function PacksPage() {
  const { items } = await fetchStoreProductsServer({
    sort: "popular",
    limit: 50,
  });

  return <PacksClient products={items} />;
}
