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

function truncateText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await fetchStoreProductBySlugServer(slug);
  if (!product) {
    return { title: "Produit introuvable" };
  }

  // Keep full "<title> | Outily" <= 60 chars (max 51 chars for product title)
  const shortTitle = truncateText(product.titleFr, 50);
  const rawDesc =
    product.descriptionFr ||
    `${product.titleFr} — Paiement à la livraison dans les 58 wilayas d'Algérie.`;
  const shortDesc = truncateText(rawDesc, 155);

  const images = Array.isArray(product.imagesJson) ? product.imagesJson : [];
  const mainImg = images.find((i) => !i.isDarkDemo)?.url || images[0]?.url;

  return {
    title: shortTitle,
    description: shortDesc,
    alternates: {
      canonical: `/produits/${slug}`,
    },
    openGraph: {
      title: `${shortTitle} | Outily`,
      description: shortDesc,
      ...(mainImg ? { images: [{ url: mainImg, alt: product.titleFr }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${shortTitle} | Outily`,
      description: shortDesc,
      ...(mainImg ? { images: [mainImg] } : {}),
    },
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

  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://outily.vercel.app"
  ).replace(/\/$/, "");
  const images = Array.isArray(product.imagesJson) ? product.imagesJson : [];
  const imageUrls = images.map((i) => i.url).filter(Boolean);

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.titleFr,
    description: truncateText(
      product.descriptionFr || product.titleFr,
      300
    ),
    image: imageUrls,
    sku: product.id,
    brand: { "@type": "Brand", name: "Outily" },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/produits/${product.slug}`,
      priceCurrency: "DZD",
      price: product.priceDzd,
      availability:
        product.stock > 0 && product.status !== "OUT_OF_STOCK"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating.toFixed(1),
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Accueil",
        item: `${siteUrl}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Catalogue",
        item: `${siteUrl}/catalogue`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.titleFr,
        item: `${siteUrl}/produits/${product.slug}`,
      },
    ],
  };

  return (
    <>
      <ProductDetailClient product={product} wilayas={wilayas} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([productSchema, breadcrumbSchema]),
        }}
      />
    </>
  );
}
