import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getFullProductDetail } from "@/services/product-detail";
import { isProductWishlisted } from "@/services/wishlist";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const product = await getFullProductDetail(slug);

  if (!product) {
    notFound();
  }

  const session = await auth();
  const initialWishlisted = session?.user?.id
    ? await isProductWishlisted(session.user.id, product.id)
    : false;

  return (
    <ProductDetailClient
      product={product}
      initialWishlisted={initialWishlisted}
      isAuthenticated={Boolean(session?.user?.id)}
    />
  );
}
