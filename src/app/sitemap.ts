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

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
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
