import { fetchStoreProductsServer } from "@/lib/api/store.api";
import { HomeClient } from "@/components/store/HomeClient";

export const revalidate = 60;

export default async function StoreHomePage() {
  const { items: products } = await fetchStoreProductsServer({
    sort: "popular",
    limit: 8,
  });

  return <HomeClient products={products} />;
}
