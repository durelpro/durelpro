import type { MetadataRoute } from "next";
import { resolveAppBaseUrl } from "@/lib/url";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = resolveAppBaseUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin/",
          "/livreur",
          "/livreur/",
          "/compte",
          "/compte/",
          "/fidelite",
          "/reinitialiser-mot-de-passe",
          "/api/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
