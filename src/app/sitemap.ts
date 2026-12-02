import type { MetadataRoute } from "next";
import { CATALOG_CATEGORIES } from "@/config/site";
import { resolveAppBaseUrl } from "@/lib/url";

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

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = resolveAppBaseUrl();
  const now = new Date();

  return [
    ...STATIC_PUBLIC_ROUTES.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: now,
      changeFrequency:
        route === "" || route === "/catalogue"
          ? ("daily" as const)
          : ("weekly" as const),
      priority: route === "" ? 1 : route === "/catalogue" ? 0.9 : 0.7,
    })),
    ...CATALOG_CATEGORIES.map((category) => ({
      url: `${baseUrl}/categories/${category.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
