import { PrismaClient, RoleCode, ProductStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { AUDITED_ARTICLES, CATALOG_CATEGORIES } from "../src/config/site";
import { ROLE_DEFINITIONS } from "../src/lib/auth/rbac";
import { ILLUSTRATIVE_BLUEPRINTS } from "../src/lib/media/blueprints";
import mediaManifest from "../src/generated/media-manifest.json";

const prisma = new PrismaClient();

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function main() {
  console.log("Seeding ZAPATA Shop database (Phase 2 + Phase 3 media sync)...");

  // 1. Roles (5 mandatory RBAC roles)
  for (const roleDef of Object.values(ROLE_DEFINITIONS)) {
    await prisma.role.upsert({
      where: { code: roleDef.code as RoleCode },
      update: {
        name: roleDef.labelFr,
        description: roleDef.descriptionFr,
        permissions: [...roleDef.permissions],
      },
      create: {
        code: roleDef.code as RoleCode,
        name: roleDef.labelFr,
        description: roleDef.descriptionFr,
        permissions: [...roleDef.permissions],
      },
    });
  }

  // 2. StoreSettings singleton
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "ZAPATA Shop",
      defaultLocale: "fr",
      defaultCurrency: "XAF",
      fxEurToXaf: 655.957,
      fxUsdToXaf: 605,
      aiProvider: "none",
      paymentMode: "SANDBOX",
      enabledPaymentProviders: ["CASH_ON_DELIVERY"],
    },
  });

  // 3. Extensible Product Categories
  const categoryIdBySlug = new Map<string, string>();
  for (let i = 0; i < CATALOG_CATEGORIES.length; i++) {
    const cat = CATALOG_CATEGORIES[i];
    if (!cat) continue;
    const record = await prisma.productCategory.upsert({
      where: { slug: cat.slug },
      update: {
        nameFr: cat.nameFr,
        nameEn: cat.nameEn,
        groupKey: cat.group,
        sortOrder: i,
      },
      create: {
        slug: cat.slug,
        nameFr: cat.nameFr,
        nameEn: cat.nameEn,
        groupKey: cat.group,
        sortOrder: i,
      },
    });
    categoryIdBySlug.set(cat.slug, record.id);
  }

  const entries = mediaManifest.entries as Record<
    string,
    { webpUrl: string; width: number; height: number; sha256: string }
  >;

  // 4. Seed the 10 real audited articles from /articles (PRIORITY, isAiGenerated = false, isDemoData = false)
  for (let i = 0; i < AUDITED_ARTICLES.length; i++) {
    const item = AUDITED_ARTICLES[i];
    if (!item) continue;
    const categoryId = categoryIdBySlug.get(item.categorySlug);
    if (!categoryId) continue;

    const slug = slugify(`${item.id}-${item.modelName}`);
    const optimized = entries[item.id];
    const filename = item.sourceFile.split("/").pop() ?? `${i + 1}.jpg`;
    const imageUrl = optimized?.webpUrl ?? `/api/articles/${encodeURIComponent(filename)}`;

    const product = await prisma.product.upsert({
      where: { slug },
      update: {
        name: item.modelName,
        brand: item.brand,
        descriptionFr: item.styleNoteFr,
        descriptionEn: item.styleNoteEn,
        categoryId,
        isDemoData: false,
      },
      create: {
        slug,
        name: item.modelName,
        brand: item.brand,
        descriptionFr: item.styleNoteFr,
        descriptionEn: item.styleNoteEn,
        basePriceXaf: null,
        status: ProductStatus.DRAFT,
        isFeatured: i < 4,
        isDemoData: false,
        categoryId,
      },
    });

    const existingImg = await prisma.productImage.findFirst({
      where: { productId: product.id, sha256: item.sha256Short },
    });

    if (existingImg) {
      await prisma.productImage.update({
        where: { id: existingImg.id },
        data: {
          url: imageUrl,
          width: optimized?.width ?? existingImg.width,
          height: optimized?.height ?? existingImg.height,
          isAiGenerated: false,
        },
      });
    } else {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: imageUrl,
          alt: item.modelName,
          colorName: item.colorways[0]?.name,
          width: optimized?.width ?? null,
          height: optimized?.height ?? null,
          sha256: item.sha256Short,
          isPrimary: true,
          isAiGenerated: false,
          qualityAlert: item.qualityAlertFr ?? null,
          sortOrder: 0,
        },
      });
    }

    for (let c = 0; c < item.colorways.length; c++) {
      const cw = item.colorways[c];
      if (!cw) continue;
      const sku = `ZPT-${String(i + 1).padStart(3, "0")}-C${c + 1}-STD`;

      const variant = await prisma.productVariant.upsert({
        where: { sku },
        update: { colorName: cw.name, colorHex: cw.hex },
        create: {
          productId: product.id,
          sku,
          colorName: cw.name,
          colorHex: cw.hex,
          size: "À définir",
          priceXaf: 0,
          isAvailable: false,
          sortOrder: c,
        },
      });

      await prisma.inventory.upsert({
        where: { variantId: variant.id },
        update: {},
        create: {
          variantId: variant.id,
          quantity: 0,
          reservedQuantity: 0,
          lowStockThreshold: 2,
        },
      });
    }
  }

  // 5. Seed the 8 illustrative expansion articles from /articles/generes/
  // Strictly isolated via isDemoData = true & isAiGenerated = true ("Visuel illustratif").
  for (let i = 0; i < ILLUSTRATIVE_BLUEPRINTS.length; i++) {
    const bp = ILLUSTRATIVE_BLUEPRINTS[i];
    if (!bp) continue;
    const categoryId = categoryIdBySlug.get(bp.categorySlug);
    if (!categoryId) continue;

    const optimized = entries[bp.id];
    if (!optimized) continue;

    const product = await prisma.product.upsert({
      where: { slug: bp.slug },
      update: {
        name: bp.modelName,
        brand: bp.brand,
        descriptionFr: bp.descriptionFr,
        descriptionEn: bp.descriptionEn,
        basePriceXaf: bp.indicativePriceXaf,
        categoryId,
        isDemoData: true,
      },
      create: {
        slug: bp.slug,
        name: bp.modelName,
        brand: bp.brand,
        descriptionFr: bp.descriptionFr,
        descriptionEn: bp.descriptionEn,
        basePriceXaf: bp.indicativePriceXaf,
        status: ProductStatus.DRAFT,
        isFeatured: i < 4,
        isDemoData: true,
        categoryId,
      },
    });

    const existingImg = await prisma.productImage.findFirst({
      where: { productId: product.id, isPrimary: true },
    });

    if (existingImg) {
      await prisma.productImage.update({
        where: { id: existingImg.id },
        data: {
          url: optimized.webpUrl,
          sha256: optimized.sha256,
          width: optimized.width,
          height: optimized.height,
          isAiGenerated: true,
        },
      });
    } else {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: optimized.webpUrl,
          alt: `${bp.modelName} — Visuel illustratif`,
          colorName: bp.colorways[0]?.name,
          width: optimized.width,
          height: optimized.height,
          sha256: optimized.sha256,
          isPrimary: true,
          isAiGenerated: true,
          sortOrder: 0,
        },
      });
    }

    for (let c = 0; c < bp.colorways.length; c++) {
      const cw = bp.colorways[c];
      if (!cw) continue;
      for (let s = 0; s < bp.sizes.length; s++) {
        const size = bp.sizes[s];
        if (!size) continue;
        const cleanSize = size.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
        const sku = `ZPT-ILL-${String(i + 1).padStart(2, "0")}-C${c + 1}-${cleanSize}`;

        const variant = await prisma.productVariant.upsert({
          where: { sku },
          update: { priceXaf: bp.indicativePriceXaf },
          create: {
            productId: product.id,
            sku,
            colorName: cw.name,
            colorHex: cw.hex,
            size,
            priceXaf: bp.indicativePriceXaf,
            isAvailable: false,
            sortOrder: c * 10 + s,
          },
        });

        await prisma.inventory.upsert({
          where: { variantId: variant.id },
          update: {},
          create: {
            variantId: variant.id,
            quantity: 0,
            reservedQuantity: 0,
            lowStockThreshold: 2,
          },
        });
      }
    }
  }

  // 6. Optional idempotent Owner bootstrap when SEED_OWNER_EMAIL & SEED_OWNER_PASSWORD are provided
  const seedOwnerEmail = process.env.SEED_OWNER_EMAIL?.trim().toLowerCase();
  const seedOwnerPassword = process.env.SEED_OWNER_PASSWORD?.trim();
  if (seedOwnerEmail && seedOwnerPassword && seedOwnerPassword.length >= 8) {
    const ownerRole = await prisma.role.findUnique({
      where: { code: RoleCode.OWNER },
    });
    if (ownerRole) {
      const existingOwner = await prisma.user.findUnique({
        where: { email: seedOwnerEmail },
      });
      if (!existingOwner) {
        const passwordHash = await bcrypt.hash(seedOwnerPassword, 12);
        await prisma.user.create({
          data: {
            email: seedOwnerEmail,
            name: "Propriétaire ZAPATA Shop",
            passwordHash,
            roleId: ownerRole.id,
            isActive: true,
            loyaltyAccount: {
              create: {
                pointsBalance: 0,
                lifetimePoints: 0,
                tier: "GOLD",
              },
            },
          },
        });
        console.log(`Seeded initial OWNER account: ${seedOwnerEmail}`);
      } else if (existingOwner.roleId !== ownerRole.id) {
        await prisma.user.update({
          where: { id: existingOwner.id },
          data: { roleId: ownerRole.id, isActive: true },
        });
        console.log(`Promoted existing account to OWNER: ${seedOwnerEmail}`);
      }
    }
  }

  console.log(
    "Seed completed: 5 roles, StoreSettings, 14 categories, 10 real audited articles + 8 illustrative catalog items."
  );
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
