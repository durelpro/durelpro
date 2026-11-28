// @vitest-environment node
import { describe, expect, it } from "vitest";
import { OrderStatus, ProductStatus, RoleCode } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { createCategory, createProductWithVariants } from "@/services/catalog";
import {
  addProductImageAdmin,
  AdminOperationError,
  createVariantAdmin,
  deleteProductAdmin,
  deleteProductImageAdmin,
  getAdminDashboardOverview,
  getAdminReports,
  getStoreSettingsAdmin,
  sendAdminNotification,
  updateCategoryAdmin,
  updateProductAdmin,
  updateStoreSettingsAdmin,
  updateUserAdmin,
  updateVariantAdmin,
} from "@/services/admin";

describe("Phase 7 — Admin CRUD, Audit Trail & Security Guards (PostgreSQL)", () => {
  it("performs full audited CRUD on category, product, variant, image, settings and blocks last-OWNER demotion", async () => {
    const ownerRole = await prisma.role.findUniqueOrThrow({
      where: { code: RoleCode.OWNER },
    });

    const uniqueSuffix = Date.now().toString();
    const existingOwner = await prisma.user.findFirst({
      where: { roleId: ownerRole.id, isActive: true },
    });

    const createdTempOwner = existingOwner
      ? null
      : await prisma.user.create({
          data: {
            email: `owner-phase7-${uniqueSuffix}@zapata.test`,
            name: "Owner Phase 7 Test",
            roleId: ownerRole.id,
            isActive: true,
          },
        });

    const owner = existingOwner ?? createdTempOwner!;
    const initialSettings = await getStoreSettingsAdmin();

    try {
      // 1. Protéger le dernier OWNER contre l'auto-rétrogradation / désactivation
      await expect(
        updateUserAdmin(owner.id, { roleCode: RoleCode.CUSTOMER }, owner.id)
      ).rejects.toBeInstanceOf(AdminOperationError);

      // 2. CRUD Catégorie
      const cat = await createCategory(
        {
          slug: `test-admin-cat-${uniqueSuffix}`,
          nameFr: "Test Admin Cat",
          nameEn: "Test Admin Cat EN",
          groupKey: "test",
          sortOrder: 99,
        },
        owner.id
      );

      const updatedCat = await updateCategoryAdmin(
        cat.id,
        { nameFr: "Test Admin Cat Modifiée", isActive: false },
        owner.id
      );
      expect(updatedCat.nameFr).toBe("Test Admin Cat Modifiée");
      expect(updatedCat.isActive).toBe(false);

      // 3. CRUD Produit + Variante + Image + Suppression propre
      const prod = await createProductWithVariants(
        {
          slug: `test-admin-prod-${uniqueSuffix}`,
          name: "Mocassin Test Admin",
          brand: "ZAPATA",
          descriptionFr: "Article de test d'intégration Phase 7.",
          categoryId: cat.id,
          basePriceXaf: 60000,
          status: ProductStatus.DRAFT,
          isFeatured: false,
          variants: [
            {
              sku: `ZPT-ADM-${uniqueSuffix}-1`,
              colorName: "Noir",
              colorHex: "#111111",
              size: "42",
              priceXaf: 60000,
              quantity: 4,
              lowStockThreshold: 2,
              isAvailable: true,
            },
          ],
        },
        owner.id
      );

      const updatedProd = await updateProductAdmin(
        prod.id,
        { status: ProductStatus.ACTIVE, isFeatured: true, name: "Mocassin Test V2" },
        owner.id
      );
      expect(updatedProd.status).toBe(ProductStatus.ACTIVE);
      expect(updatedProd.isFeatured).toBe(true);

      const extraVariant = await createVariantAdmin(
        prod.id,
        {
          sku: `ZPT-ADM-${uniqueSuffix}-2`,
          colorName: "Camel",
          colorHex: "#C19A6B",
          size: "43",
          priceXaf: 65000,
          quantity: 2,
          lowStockThreshold: 2,
          isAvailable: true,
        },
        owner.id
      );
      expect(extraVariant.priceXaf).toBe(65000);

      const repriced = await updateVariantAdmin(
        extraVariant.id,
        { priceXaf: 68000, lowStockThreshold: 5 },
        owner.id
      );
      expect(repriced.priceXaf).toBe(68000);
      expect(repriced.inventory?.lowStockThreshold).toBe(5);

      const img = await addProductImageAdmin(
        prod.id,
        {
          url: "/api/articles/1.jpg",
          alt: "Photo test admin",
          colorName: "Noir",
          isPrimary: true,
          isAiGenerated: false,
        },
        owner.id
      );
      expect(img.isPrimary).toBe(true);
      await deleteProductImageAdmin(img.id, owner.id);

      // 4. Paramètres boutique & Notification
      const updatedSettings = await updateStoreSettingsAdmin(
        { storeName: "ZAPATA Shop Test", aiProvider: "none" },
        owner.id
      );
      expect(updatedSettings.storeName).toBe("ZAPATA Shop Test");

      const notif = await sendAdminNotification(
        {
          userId: owner.id,
          channel: "IN_APP",
          title: "Test Phase 7",
          body: "Notification vérifiée en base.",
          linkUrl: "/admin",
        },
        owner.id
      );
      expect(notif.title).toBe("Test Phase 7");

      // 5. Tableau de bord KPI + Rapports + AuditLog réel
      const overview = await getAdminDashboardOverview();
      expect(overview.kpis.productsCount).toBeGreaterThan(0);
      expect(overview.ordersByStatus[OrderStatus.RECEIVED]).toBeTypeOf("number");
      expect(overview.recentAudits.length).toBeGreaterThan(0);

      const reports = await getAdminReports();
      expect(reports.categoryCatalogDistribution.length).toBeGreaterThan(0);

      const auditEntry = await prisma.auditLog.findFirst({
        where: {
          actorId: owner.id,
          action: "VARIANT_UPDATED",
          entityId: extraVariant.id,
        },
      });
      expect(auditEntry).not.toBeNull();

      // 6. Nettoyage complet
      const delRes = await deleteProductAdmin(prod.id, owner.id);
      expect(delRes.mode).toBe("deleted");
      await prisma.productCategory.delete({ where: { id: cat.id } });
      await prisma.notification.delete({ where: { id: notif.id } });
      await updateStoreSettingsAdmin(
        {
          storeName: initialSettings.storeName,
          aiProvider:
            initialSettings.aiProvider === "gemini" ||
            initialSettings.aiProvider === "openai"
              ? initialSettings.aiProvider
              : "none",
        },
        owner.id
      );
    } finally {
      if (createdTempOwner) {
        await prisma.auditLog.deleteMany({ where: { actorId: createdTempOwner.id } });
        await prisma.user.delete({ where: { id: createdTempOwner.id } });
      }
    }
  });
});
