import { prisma } from "@/lib/db/prisma";

export async function listUserWishlist(userId: string) {
  return prisma.wishlist.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: {
          category: true,
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
          variants: {
            orderBy: [{ sortOrder: "asc" }],
            include: { inventory: true },
          },
        },
      },
    },
  });
}

export async function toggleUserWishlist(
  userId: string,
  productId: string
): Promise<{ wishlisted: boolean }> {
  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    await prisma.wishlist.delete({ where: { id: existing.id } });
    return { wishlisted: false };
  }

  await prisma.wishlist.create({
    data: { userId, productId },
  });
  return { wishlisted: true };
}

export async function isProductWishlisted(
  userId: string,
  productId: string
): Promise<boolean> {
  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId, productId } },
    select: { id: true },
  });
  return Boolean(existing);
}
