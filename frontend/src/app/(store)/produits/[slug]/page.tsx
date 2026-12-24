import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  fetchStoreProductBySlugServer,
  fetchWilayasServer,
} from "@/lib/api/store.api";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchStoreProductBySlugServer(slug);
  if (!product) {
    return { title: "Produit introuvable" };
  }
  return {
    title: product.titleFr,
    description:
      product.descriptionFr ||
      `${product.titleFr} — Paiement à la livraison dans les 58 wilayas d'Algérie.`,
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [product, wilayas] = await Promise.all([
    fetchStoreProductBySlugServer(slug),
    fetchWilayasServer(),
  ]);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient product={product} wilayas={wilayas} />;
}
