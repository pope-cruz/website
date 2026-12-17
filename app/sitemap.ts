import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://pope.dev",
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://pope.dev/events",
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
