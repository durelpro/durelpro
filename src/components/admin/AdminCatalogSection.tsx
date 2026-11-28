"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Trash2, Image as ImageIcon, Package, Layers } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export interface AdminCategoryItem {
  id: string;
  slug: string;
  nameFr: string;
  nameEn: string;
  groupKey: string;
  sortOrder: number;
  isActive: boolean;
  _count?: { products: number };
}

export interface AdminProductItem {
  id: string;
  slug: string;
  name: string;
  brand: string;
  descriptionFr: string;
  basePriceXaf: number | null;
  compareAtPriceXaf: number | null;
  status: "DRAFT" | "ACTIVE" | "ARCHIVED";
  isFeatured: boolean;
  categoryId: string;
  category: { id: string; nameFr: string; slug: string };
  images: Array<{
    id: string;
    url: string;
    alt: string;
    colorName: string | null;
    isPrimary: boolean;
    isAiGenerated: boolean;
  }>;
  variants: Array<{
    id: string;
    sku: string;
    colorName: string;
    colorHex: string;
    size: string;
    priceXaf: number;
    isAvailable: boolean;
    inventory: {
      id: string;
      quantity: number;
      reservedQuantity: number;
      lowStockThreshold: number;
    } | null;
  }>;
}

interface AdminCatalogSectionProps {
  mode: "products" | "categories";
  canWriteCatalog: boolean;
  canWriteInventory: boolean;
  onNotify: (msg: string, tone?: "success" | "error") => void;
  onDataChanged: () => void;
}

export function AdminCatalogSection({
  mode,
  canWriteCatalog,
  canWriteInventory,
  onNotify,
  onDataChanged,
}: AdminCatalogSectionProps) {
  const [products, setProducts] = React.useState<AdminProductItem[]>([]);
  const [categories, setCategories] = React.useState<AdminCategoryItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [expandedProductId, setExpandedProductId] = React.useState<string | null>(null);
  const [editingProductId, setEditingProductId] = React.useState<string | null>(null);
  const [editProdDraft, setEditProdDraft] = React.useState({
    name: "",
    brand: "",
    descriptionFr: "",
    categoryId: "",
    basePriceXaf: "",
    compareAtPriceXaf: "",
  });

  // Formulaire création produit
  const [newProd, setNewProd] = React.useState({
    name: "",
    slug: "",
    brand: "ZAPATA",
    categoryId: "",
    descriptionFr: "",
    priceXaf: "45000",
    sku: "",
    colorName: "Noir",
    colorHex: "#111111",
    size: "42",
    quantity: "5",
    status: "ACTIVE" as "ACTIVE" | "DRAFT",
  });

  // Formulaire création catégorie
  const [newCat, setNewCat] = React.useState({
    slug: "",
    nameFr: "",
    nameEn: "",
    groupKey: "general",
    sortOrder: "50",
  });

  // Formulaire variante rapide
  const [variantDraft, setVariantDraft] = React.useState({
    sku: "",
    colorName: "",
    colorHex: "#1A1A1A",
    size: "",
    priceXaf: "45000",
    quantity: "3",
  });

  // Formulaire image rapide
  const [imageDraft, setImageDraft] = React.useState({
    url: "",
    alt: "",
    colorName: "",
    isPrimary: false,
    isAiGenerated: false,
  });

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch("/api/products?status=ALL"),
        fetch("/api/categories?all=true"),
      ]);
      const prodData = (await prodRes.json()) as { products?: AdminProductItem[] };
      const catData = (await catRes.json()) as { categories?: AdminCategoryItem[] };
      setProducts(prodData.products ?? []);
      setCategories(catData.categories ?? []);
      if (catData.categories && catData.categories[0] && !newProd.categoryId) {
        setNewProd((prev) => ({
          ...prev,
          categoryId: prev.categoryId || catData.categories?.[0]?.id || "",
        }));
      }
    } catch {
      onNotify("Impossible de charger le catalogue.", "error");
    } finally {
      setLoading(false);
    }
  }, [newProd.categoryId, onNotify]);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!canWriteCatalog) return;
    const price = Number(newProd.priceXaf);
    const qty = Number(newProd.quantity);
    const autoSlug =
      newProd.slug.trim() ||
      newProd.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: autoSlug,
        name: newProd.name,
        brand: newProd.brand,
        descriptionFr: newProd.descriptionFr,
        categoryId: newProd.categoryId,
        basePriceXaf: price,
        status: newProd.status,
        isFeatured: false,
        variants: [
          {
            sku: newProd.sku || `ZPT-${Date.now().toString().slice(-6)}`,
            colorName: newProd.colorName,
            colorHex: newProd.colorHex,
            size: newProd.size,
            priceXaf: price,
            quantity: qty,
            lowStockThreshold: 3,
            isAvailable: qty > 0,
          },
        ],
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Erreur lors de la création du produit.", "error");
      return;
    }
    onNotify("Produit créé et enregistré en base PostgreSQL.");
    setNewProd((prev) => ({ ...prev, name: "", slug: "", descriptionFr: "", sku: "" }));
    await loadData();
    onDataChanged();
  }

  async function handleUpdateProductStatus(
    productId: string,
    status: "ACTIVE" | "DRAFT" | "ARCHIVED",
    isFeatured?: boolean
  ) {
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        ...(isFeatured !== undefined ? { isFeatured } : {}),
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Modification refusée.", "error");
      return;
    }
    onNotify("Produit mis à jour.");
    await loadData();
    onDataChanged();
  }

  async function handleDeleteProduct(productId: string, name: string) {
    if (!window.confirm(`Supprimer ou archiver « ${name} » ?`)) return;
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string; message?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Suppression impossible.", "error");
      return;
    }
    onNotify(data.message ?? "Produit supprimé.");
    await loadData();
    onDataChanged();
  }

  async function handleAdjustStock(variantId: string, delta: number) {
    const res = await fetch(`/api/inventory/${variantId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        delta,
        reason: delta > 0 ? "Réapprovisionnement admin" : "Ajustement manuel admin",
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Ajustement stock refusé.", "error");
      return;
    }
    onNotify(`Stock ajusté (${delta > 0 ? `+${delta}` : delta}).`);
    await loadData();
    onDataChanged();
  }

  async function handleUpdateVariantPrice(variantId: string, currentPrice: number) {
    const raw = window.prompt("Nouveau prix en XAF (entier) :", String(currentPrice));
    if (!raw) return;
    const priceXaf = Number.parseInt(raw, 10);
    if (!Number.isFinite(priceXaf) || priceXaf < 0) {
      onNotify("Prix XAF invalide.", "error");
      return;
    }
    const res = await fetch(`/api/admin/variants/${variantId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priceXaf }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Mise à jour du prix refusée.", "error");
      return;
    }
    onNotify(`Prix mis à jour : ${formatPrice(priceXaf, "XAF", "fr")}.`);
    await loadData();
    onDataChanged();
  }

  async function handleAddVariant(productId: string, e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/admin/products/${productId}/variants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sku: variantDraft.sku,
        colorName: variantDraft.colorName,
        colorHex: variantDraft.colorHex,
        size: variantDraft.size,
        priceXaf: Number(variantDraft.priceXaf),
        quantity: Number(variantDraft.quantity),
        lowStockThreshold: 3,
        isAvailable: Number(variantDraft.quantity) > 0,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Impossible d'ajouter la variante.", "error");
      return;
    }
    onNotify("Variante ajoutée.");
    setVariantDraft({
      sku: "",
      colorName: "",
      colorHex: "#1A1A1A",
      size: "",
      priceXaf: "45000",
      quantity: "3",
    });
    await loadData();
    onDataChanged();
  }

  async function handleAddImage(productId: string, e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/admin/products/${productId}/images`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: imageDraft.url,
        alt: imageDraft.alt,
        colorName: imageDraft.colorName || null,
        isPrimary: imageDraft.isPrimary,
        isAiGenerated: imageDraft.isAiGenerated,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Impossible d'ajouter l'image.", "error");
      return;
    }
    onNotify("Image produit ajoutée.");
    setImageDraft({
      url: "",
      alt: "",
      colorName: "",
      isPrimary: false,
      isAiGenerated: false,
    });
    await loadData();
    onDataChanged();
  }

  async function handleDeleteImage(imageId: string) {
    const res = await fetch(`/api/admin/images/${imageId}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Suppression d'image refusée.", "error");
      return;
    }
    onNotify("Image supprimée.");
    await loadData();
    onDataChanged();
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: newCat.slug,
        nameFr: newCat.nameFr,
        nameEn: newCat.nameEn,
        groupKey: newCat.groupKey,
        sortOrder: Number(newCat.sortOrder) || 0,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Impossible de créer la catégorie.", "error");
      return;
    }
    onNotify("Catégorie créée.");
    setNewCat({ slug: "", nameFr: "", nameEn: "", groupKey: "general", sortOrder: "50" });
    await loadData();
    onDataChanged();
  }

  async function handleEditCategoryQuick(cat: AdminCategoryItem) {
    const nextFr = window.prompt("Nouveau nom (FR) :", cat.nameFr);
    if (!nextFr || !nextFr.trim()) return;
    const nextEn = window.prompt("Nouveau nom (EN) :", cat.nameEn) ?? cat.nameEn;
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nameFr: nextFr.trim(),
        nameEn: nextEn.trim() || cat.nameEn,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Modification catégorie refusée.", "error");
      return;
    }
    onNotify(`Catégorie « ${nextFr.trim()} » renommée.`);
    await loadData();
    onDataChanged();
  }

  function startEditProduct(product: AdminProductItem) {
    setEditingProductId(product.id);
    setEditProdDraft({
      name: product.name,
      brand: product.brand,
      descriptionFr: product.descriptionFr,
      categoryId: product.categoryId,
      basePriceXaf: product.basePriceXaf != null ? String(product.basePriceXaf) : "",
      compareAtPriceXaf:
        product.compareAtPriceXaf != null ? String(product.compareAtPriceXaf) : "",
    });
  }

  async function handleSaveProductEdit(productId: string, e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editProdDraft.name,
        brand: editProdDraft.brand,
        descriptionFr: editProdDraft.descriptionFr,
        categoryId: editProdDraft.categoryId,
        basePriceXaf: editProdDraft.basePriceXaf
          ? Number.parseInt(editProdDraft.basePriceXaf, 10)
          : null,
        compareAtPriceXaf: editProdDraft.compareAtPriceXaf
          ? Number.parseInt(editProdDraft.compareAtPriceXaf, 10)
          : null,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Modification produit refusée.", "error");
      return;
    }
    onNotify("Fiche produit modifiée et journalisée.");
    setEditingProductId(null);
    await loadData();
    onDataChanged();
  }

  async function handleToggleCategory(cat: AdminCategoryItem) {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      onNotify(data.error ?? "Modification refusée.", "error");
      return;
    }
    onNotify(`Catégorie « ${cat.nameFr} » mise à jour.`);
    await loadData();
    onDataChanged();
  }

  if (loading) {
    return <p className="text-sm text-[var(--color-fg-muted)]">Chargement du catalogue...</p>;
  }

  if (mode === "categories") {
    return (
      <div className="space-y-6">
        {canWriteCatalog && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Layers className="h-4 w-4 text-[var(--color-gold-text)]" />
                Nouvelle catégorie extensible
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateCategory} className="grid items-end gap-3 sm:grid-cols-5">
                <Input
                  label="Slug"
                  placeholder="slug-categorie"
                  value={newCat.slug}
                  onChange={(e) => setNewCat({ ...newCat, slug: e.target.value })}
                  required
                />
                <Input
                  label="Nom (FR)"
                  placeholder="Nom français"
                  value={newCat.nameFr}
                  onChange={(e) => setNewCat({ ...newCat, nameFr: e.target.value })}
                  required
                />
                <Input
                  label="Name (EN)"
                  placeholder="English name"
                  value={newCat.nameEn}
                  onChange={(e) => setNewCat({ ...newCat, nameEn: e.target.value })}
                  required
                />
                <Input
                  label="Groupe"
                  placeholder="ex: vetements"
                  value={newCat.groupKey}
                  onChange={(e) => setNewCat({ ...newCat, groupKey: e.target.value })}
                  required
                />
                <Button type="submit" size="sm">
                  <Plus className="mr-1 h-4 w-4" /> Ajouter
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Catégories actives et archivées ({categories.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--color-border)] text-[var(--color-fg-muted)]">
                <tr>
                  <th className="py-2 pr-3">Catégorie FR / EN</th>
                  <th className="py-2 pr-3">Slug</th>
                  <th className="py-2 pr-3">Groupe</th>
                  <th className="py-2 pr-3">Produits</th>
                  <th className="py-2 pr-3">Statut</th>
                  {canWriteCatalog && <th className="py-2">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="py-2.5 pr-3 font-medium text-[var(--color-fg)]">
                      {cat.nameFr}
                      <span className="ml-2 text-[var(--color-fg-muted)]">({cat.nameEn})</span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono">{cat.slug}</td>
                    <td className="py-2.5 pr-3">{cat.groupKey}</td>
                    <td className="py-2.5 pr-3 tabular-nums">{cat._count?.products ?? 0}</td>
                    <td className="py-2.5 pr-3">
                      <Badge variant={cat.isActive ? "success" : "neutral"}>
                        {cat.isActive ? "Active" : "Masquée"}
                      </Badge>
                    </td>
                    {canWriteCatalog && (
                      <td className="flex flex-wrap gap-1.5 py-2.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditCategoryQuick(cat)}
                        >
                          Modifier
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleCategory(cat)}
                        >
                          {cat.isActive ? "Masquer" : "Activer"}
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {canWriteCatalog && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Package className="h-4 w-4 text-[var(--color-gold-text)]" />
              Ajouter un produit (avec variante et stock initiaux)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateProduct} className="grid items-end gap-3 sm:grid-cols-3">
              <Input
                label="Nom du produit *"
                placeholder="ex: Mocassin Cuir Noir"
                value={newProd.name}
                onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                required
              />
              <Input
                label="Marque *"
                placeholder="ex: ZAPATA"
                value={newProd.brand}
                onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                required
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-fg-muted)]">
                  Catégorie
                </label>
                <select
                  className="min-h-11 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-3 py-2 text-sm text-[var(--color-fg)]"
                  value={newProd.categoryId}
                  onChange={(e) => setNewProd({ ...newProd, categoryId: e.target.value })}
                  required
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameFr}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="SKU unique"
                placeholder="ex: ZPT-001"
                value={newProd.sku}
                onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
              />
              <Input
                label="Couleur *"
                placeholder="ex: Noir"
                value={newProd.colorName}
                onChange={(e) => setNewProd({ ...newProd, colorName: e.target.value })}
                required
              />
              <Input
                label="Taille *"
                placeholder="ex: 42 ou L"
                value={newProd.size}
                onChange={(e) => setNewProd({ ...newProd, size: e.target.value })}
                required
              />
              <Input
                label="Prix XAF *"
                type="number"
                min={0}
                placeholder="45000"
                value={newProd.priceXaf}
                onChange={(e) => setNewProd({ ...newProd, priceXaf: e.target.value })}
                required
              />
              <Input
                label="Stock initial *"
                type="number"
                min={0}
                placeholder="5"
                value={newProd.quantity}
                onChange={(e) => setNewProd({ ...newProd, quantity: e.target.value })}
                required
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-fg-muted)]">
                  Statut
                </label>
                <select
                  className="min-h-11 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-3 py-2 text-sm text-[var(--color-fg)]"
                  value={newProd.status}
                  onChange={(e) =>
                    setNewProd({
                      ...newProd,
                      status: e.target.value as "ACTIVE" | "DRAFT",
                    })
                  }
                >
                  <option value="ACTIVE">Actif en boutique</option>
                  <option value="DRAFT">Brouillon</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Description commerciale française *"
                  placeholder="Description précise de l'article"
                  value={newProd.descriptionFr}
                  onChange={(e) =>
                    setNewProd({ ...newProd, descriptionFr: e.target.value })
                  }
                  required
                />
              </div>
              <Button type="submit" size="sm">
                <Plus className="mr-1 h-4 w-4" /> Créer le produit
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {products.map((product) => {
          const isOpen = expandedProductId === product.id;
          const totalStock = product.variants.reduce(
            (acc, v) => acc + (v.inventory?.quantity ?? 0),
            0
          );
          return (
            <Card key={product.id}>
              <CardContent className="space-y-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/produit/${product.slug}`}
                        className="font-semibold text-[var(--color-fg)] hover:text-[var(--color-gold-text)]"
                      >
                        {product.name}
                      </Link>
                      <Badge
                        variant={
                          product.status === "ACTIVE"
                            ? "success"
                            : product.status === "DRAFT"
                            ? "warning"
                            : "neutral"
                        }
                      >
                        {product.status}
                      </Badge>
                      {product.isFeatured && <Badge variant="gold">Vedette</Badge>}
                    </div>
                    <p className="text-xs text-[var(--color-fg-muted)]">
                      {product.brand} · {product.category.nameFr} ·{" "}
                      {product.variants.length} variante(s) · Stock total : {totalStock} ·{" "}
                      {product.images.length} image(s)
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setExpandedProductId(isOpen ? null : product.id)}
                    >
                      {isOpen ? "Fermer détails" : "Variantes / Stocks / Images"}
                    </Button>
                    {canWriteCatalog && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            editingProductId === product.id
                              ? setEditingProductId(null)
                              : startEditProduct(product)
                          }
                        >
                          {editingProductId === product.id ? "Annuler" : "Modifier"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            handleUpdateProductStatus(
                              product.id,
                              product.status === "ACTIVE" ? "DRAFT" : "ACTIVE"
                            )
                          }
                        >
                          {product.status === "ACTIVE" ? "Passer brouillon" : "Publier"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            handleUpdateProductStatus(
                              product.id,
                              product.status,
                              !product.isFeatured
                            )
                          }
                        >
                          {product.isFeatured ? "Retirer vedette" : "Mettre vedette"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteProduct(product.id, product.name)}
                        >
                          <Trash2 className="h-4 w-4 text-red-400" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {editingProductId === product.id && canWriteCatalog && (
                  <form
                    onSubmit={(e) => handleSaveProductEdit(product.id, e)}
                    className="grid items-end gap-3 rounded-xl border border-[var(--color-gold)]/30 bg-[var(--color-surface-elevated)]/40 p-4 sm:grid-cols-3"
                  >
                    <Input
                      label="Nom *"
                      value={editProdDraft.name}
                      onChange={(e) =>
                        setEditProdDraft({ ...editProdDraft, name: e.target.value })
                      }
                      required
                    />
                    <Input
                      label="Marque *"
                      value={editProdDraft.brand}
                      onChange={(e) =>
                        setEditProdDraft({ ...editProdDraft, brand: e.target.value })
                      }
                      required
                    />
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-fg-muted)]">
                        Catégorie
                      </label>
                      <select
                        className="min-h-11 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-3 text-sm"
                        value={editProdDraft.categoryId}
                        onChange={(e) =>
                          setEditProdDraft({
                            ...editProdDraft,
                            categoryId: e.target.value,
                          })
                        }
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nameFr}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Input
                      label="Prix base XAF"
                      type="number"
                      min={0}
                      value={editProdDraft.basePriceXaf}
                      onChange={(e) =>
                        setEditProdDraft({
                          ...editProdDraft,
                          basePriceXaf: e.target.value,
                        })
                      }
                    />
                    <Input
                      label="Prix barré XAF"
                      type="number"
                      min={0}
                      value={editProdDraft.compareAtPriceXaf}
                      onChange={(e) =>
                        setEditProdDraft({
                          ...editProdDraft,
                          compareAtPriceXaf: e.target.value,
                        })
                      }
                    />
                    <div className="sm:col-span-3">
                      <Input
                        label="Description FR *"
                        value={editProdDraft.descriptionFr}
                        onChange={(e) =>
                          setEditProdDraft({
                            ...editProdDraft,
                            descriptionFr: e.target.value,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="flex gap-2 sm:col-span-3">
                      <Button type="submit" size="sm">
                        Enregistrer les modifications
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingProductId(null)}
                      >
                        Annuler
                      </Button>
                    </div>
                  </form>
                )}

                {isOpen && (
                  <div className="space-y-5 border-t border-[var(--color-border)] pt-4">
                    <div>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-gold-text)]">
                        Variantes, Prix XAF & Stocks atomiques
                      </h4>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-[var(--color-border)] text-[var(--color-fg-muted)]">
                            <tr>
                              <th className="py-1.5 pr-3">SKU</th>
                              <th className="py-1.5 pr-3">Couleur / Taille</th>
                              <th className="py-1.5 pr-3">Prix</th>
                              <th className="py-1.5 pr-3">Stock (dispo/total)</th>
                              <th className="py-1.5">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--color-border)]">
                            {product.variants.map((v) => {
                              const qty = v.inventory?.quantity ?? 0;
                              const resv = v.inventory?.reservedQuantity ?? 0;
                              const avail = Math.max(0, qty - resv);
                              return (
                                <tr key={v.id}>
                                  <td className="py-2 pr-3 font-mono">{v.sku}</td>
                                  <td className="py-2 pr-3">
                                    <span
                                      className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full border border-white/20"
                                      style={{ backgroundColor: v.colorHex }}
                                    />
                                    {v.colorName} · {v.size}
                                  </td>
                                  <td className="py-2 pr-3 tabular-nums font-medium">
                                    {formatPrice(v.priceXaf, "XAF", "fr")}
                                  </td>
                                  <td className="py-2 pr-3 tabular-nums">
                                    {avail} / {qty}
                                  </td>
                                  <td className="flex flex-wrap gap-1.5 py-2">
                                    {canWriteInventory && (
                                      <>
                                        <Button
                                          variant="secondary"
                                          size="sm"
                                          onClick={() => handleAdjustStock(v.id, 1)}
                                        >
                                          +1
                                        </Button>
                                        <Button
                                          variant="secondary"
                                          size="sm"
                                          onClick={() => handleAdjustStock(v.id, -1)}
                                        >
                                          -1
                                        </Button>
                                      </>
                                    )}
                                    {canWriteCatalog && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() =>
                                          handleUpdateVariantPrice(v.id, v.priceXaf)
                                        }
                                      >
                                        Prix
                                      </Button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {canWriteCatalog && (
                        <form
                          onSubmit={(e) => handleAddVariant(product.id, e)}
                          className="mt-3 grid items-end gap-2 sm:grid-cols-6"
                        >
                          <Input
                            label="SKU *"
                            placeholder="ZPT-VAR"
                            value={variantDraft.sku}
                            onChange={(e) =>
                              setVariantDraft({ ...variantDraft, sku: e.target.value })
                            }
                            required
                          />
                          <Input
                            label="Couleur *"
                            placeholder="Camel"
                            value={variantDraft.colorName}
                            onChange={(e) =>
                              setVariantDraft({
                                ...variantDraft,
                                colorName: e.target.value,
                              })
                            }
                            required
                          />
                          <Input
                            label="Hex *"
                            placeholder="#1A1A1A"
                            value={variantDraft.colorHex}
                            onChange={(e) =>
                              setVariantDraft({
                                ...variantDraft,
                                colorHex: e.target.value,
                              })
                            }
                            required
                          />
                          <Input
                            label="Taille *"
                            placeholder="43"
                            value={variantDraft.size}
                            onChange={(e) =>
                              setVariantDraft({ ...variantDraft, size: e.target.value })
                            }
                            required
                          />
                          <Input
                            label="Prix XAF"
                            type="number"
                            min={0}
                            placeholder="45000"
                            value={variantDraft.priceXaf}
                            onChange={(e) =>
                              setVariantDraft({
                                ...variantDraft,
                                priceXaf: e.target.value,
                              })
                            }
                            required
                          />
                          <Button type="submit" size="sm">
                            + Variante
                          </Button>
                        </form>
                      )}
                    </div>

                    <div>
                      <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-gold-text)]">
                        <ImageIcon className="h-3.5 w-3.5" /> Images associées (
                        {product.images.length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {product.images.map((img) => (
                          <div
                            key={img.id}
                            className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs"
                          >
                            <span className="max-w-[200px] truncate font-mono">
                              {img.url}
                            </span>
                            {img.isPrimary && <Badge variant="gold">Principale</Badge>}
                            {img.isAiGenerated && (
                              <Badge variant="warning">Visuel illustratif</Badge>
                            )}
                            {canWriteCatalog && (
                              <button
                                type="button"
                                className="text-red-400 hover:underline"
                                onClick={() => handleDeleteImage(img.id)}
                              >
                                Suppr.
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      {canWriteCatalog && (
                        <form
                          onSubmit={(e) => handleAddImage(product.id, e)}
                          className="mt-3 grid items-end gap-2 sm:grid-cols-5"
                        >
                          <Input
                            label="URL image *"
                            placeholder="/api/articles/1.jpg"
                            value={imageDraft.url}
                            onChange={(e) =>
                              setImageDraft({ ...imageDraft, url: e.target.value })
                            }
                            required
                          />
                          <Input
                            label="Texte alt *"
                            placeholder="Description image"
                            value={imageDraft.alt}
                            onChange={(e) =>
                              setImageDraft({ ...imageDraft, alt: e.target.value })
                            }
                            required
                          />
                          <Input
                            label="Couleur"
                            placeholder="Noir"
                            value={imageDraft.colorName}
                            onChange={(e) =>
                              setImageDraft({
                                ...imageDraft,
                                colorName: e.target.value,
                              })
                            }
                          />
                          <label className="flex min-h-11 items-center gap-2 text-xs text-[var(--color-fg-muted)]">
                            <input
                              type="checkbox"
                              checked={imageDraft.isAiGenerated}
                              onChange={(e) =>
                                setImageDraft({
                                  ...imageDraft,
                                  isAiGenerated: e.target.checked,
                                })
                              }
                            />
                            Visuel illustratif (IA)
                          </label>
                          <Button type="submit" size="sm">
                            + Image
                          </Button>
                        </form>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
