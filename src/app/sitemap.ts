import type { MetadataRoute } from "next";
import { getAppOrigin } from "@/lib/seo/origin";

export default function sitemap(): MetadataRoute.Sitemap {
  const appUrl = getAppOrigin();

  return [
    {
      url: `${appUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${appUrl}/login`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${appUrl}/register`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}
