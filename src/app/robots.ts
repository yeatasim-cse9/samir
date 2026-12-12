import type { MetadataRoute } from "next";
import { getAppOrigin } from "@/lib/seo/origin";

export default function robots(): MetadataRoute.Robots {
  const appUrl = getAppOrigin();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/register"],
        disallow: ["/admin", "/api/", "/dashboard", "/onboarding", "/courses"],
      },
    ],
    sitemap: `${appUrl}/sitemap.xml`,
  };
}
