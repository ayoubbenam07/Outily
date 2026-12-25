import type { MetadataRoute } from "next";
import { fetchStoreProductsServer } from "@/lib/api/store.api";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://outily.vercel.app"
  ).replace(/\/$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/catalogue`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/packs`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/suivi`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/a-propos`, changeFrequency: "monthly", priority: 0.5 },
    {
      url: `${baseUrl}/livraison-retours`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  try {
    const { items } = await fetchStoreProductsServer({ limit: 100 });
    const productRoutes: MetadataRoute.Sitemap = items.map((product) => ({
      url: `${baseUrl}/produits/${product.slug}`,
      lastModified: product.updatedAt ? new Date(product.updatedAt) : new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    }));
    return [...staticRoutes, ...productRoutes];
  } catch {
    return staticRoutes;
  }
}
