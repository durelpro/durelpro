import type { MetadataRoute } from "next";

const STATIC_PUBLIC_ROUTES = [
  "",
  "/catalogue",
  "/collections",
  "/nouveautes",
  "/tendances",
  "/promotions",
  "/recherche",
  "/tenues",
  "/styliste-ia",
  "/style-swipe",
  "/suivi",
  "/a-propos",
  "/livraison-et-retours",
  "/guide-des-tailles",
  "/contact",
  "/mentions-legales",
] as const;

const CATEGORY_SLUGS = [
  "baskets",
  "chaussures-luxe",
  "boots-sandales",
  "vetements-hommes",
  "vetements-femmes",
  "vetements-enfants",
  "vetements-unisexe",
  "streetwear",
  "sportswear",
  "formalwear",
  "tenues-traditionnelles-modernes",
  "accessoires",
  "parfums",
  "bijoux-montres",
] as const;

function resolveBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) return `https://${vercelProd.replace(/\/$/, "")}`;
  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) return `https://${vercelPreview.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = resolveBaseUrl();
  const now = new Date();

  return [
    ...STATIC_PUBLIC_ROUTES.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: now,
      changeFrequency: route === "" || route === "/catalogue" ? ("daily" as const) : ("weekly" as const),
      priority: route === "" ? 1 : route === "/catalogue" ? 0.9 : 0.7,
    })),
    ...CATEGORY_SLUGS.map((slug) => ({
      url: `${baseUrl}/categories/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
