import * as React from "react";
import type { Metadata } from "next";
import { fetchStoreProductsServer } from "@/lib/api/store.api";
import { CatalogClient } from "@/components/store/CatalogClient";

export const revalidate = 60;

const USE_CASE_META: Record<string, { title: string; description: string }> = {
  randonnee: {
    title: "Équipement Randonnée & Bivouac",
    description:
      "Lampes longue autonomie IPX6 et matériel de bivouac testés en Algérie. Livraison 58 wilayas, paiement à la réception.",
  },
  auto: {
    title: "Équipement Urgence Auto",
    description:
      "Éclairage de secours, signalisation et outils pour votre voiture. Livraison 58 wilayas avec paiement à la livraison.",
  },
  maison: {
    title: "Éclairage Maison & Coupures",
    description:
      "Lampes rechargeables USB-C et lanternes fiables pour la maison et les coupures de courant. Livraison 58 wilayas.",
  },
};

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ useCase?: string; cat?: string }>;
}): Promise<Metadata> {
  const { useCase, cat } = await searchParams;

  if (useCase && USE_CASE_META[useCase]) {
    const meta = USE_CASE_META[useCase];
    return {
      title: meta.title,
      description: meta.description,
      alternates: { canonical: `/catalogue?useCase=${useCase}` },
      openGraph: { title: `${meta.title} | Outily`, description: meta.description },
    };
  }

  const title = cat
    ? `Catalogue ${cat.charAt(0).toUpperCase() + cat.slice(1)}`
    : "Catalogue — Tous nos produits";
  const description =
    "Explorez notre catalogue de lampes tactiques, matériel de camping et outils fiables. Livraison 58 wilayas, paiement à la livraison.";
  const canonical = cat ? `/catalogue?cat=${cat}` : "/catalogue";

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title: `${title} | Outily`, description },
  };
}

export default async function CatalogPage() {
  const { items } = await fetchStoreProductsServer({
    sort: "popular",
    limit: 24,
  });

  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
          <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#111111]">
            Tous nos produits
          </h1>
          <p className="mt-4 text-sm text-[#52525B]">Chargement du catalogue...</p>
        </div>
      }
    >
      <CatalogClient initialProducts={items} />
    </React.Suspense>
  );
}
