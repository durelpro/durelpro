import { notFound } from "next/navigation";
import { CATALOG_CATEGORIES } from "@/config/site";
import { getStorefrontItems } from "@/lib/media/manifest";
import { CategoryDetailClient } from "@/components/catalog/CategoryDetailClient";

export function generateStaticParams() {
  return CATALOG_CATEGORIES.map((category) => ({ slug: category.slug }));
}

export default async function CategoryDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const category = CATALOG_CATEGORIES.find((cat) => cat.slug === slug);

  if (!category) {
    notFound();
  }

  const items = getStorefrontItems().filter(
    (item) => item.categorySlug === category.slug
  );

  return <CategoryDetailClient category={category} items={items} />;
}
