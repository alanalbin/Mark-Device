import CatalogApp from "@/components/CatalogApp";
import { fetchCatalog } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { data, source } = await fetchCatalog();
  return <CatalogApp initialData={data} dataSource={source} />;
}
