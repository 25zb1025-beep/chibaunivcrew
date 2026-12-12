import type { MetadataRoute } from "next";
import { getSortedNews } from "@/lib/data";
import { getSiteUrl } from "@/lib/site-url";

const siteUrl = getSiteUrl();

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
    { path: "", priority: 1.0, changeFrequency: "weekly" },
    { path: "/about", priority: 0.9, changeFrequency: "monthly" },
    { path: "/recruit", priority: 0.9, changeFrequency: "weekly" },
    { path: "/results", priority: 0.8, changeFrequency: "monthly" },
    { path: "/history", priority: 0.8, changeFrequency: "yearly" },
    { path: "/news", priority: 0.8, changeFrequency: "weekly" },
    { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  ];

  const newsRoutes: MetadataRoute.Sitemap = getSortedNews().map((article) => ({
    url: `${siteUrl}/news/${article.id}`,
    lastModified: new Date(article.date),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [
    ...staticRoutes.map((r) => ({
      url: `${siteUrl}${r.path}`,
      lastModified: now,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...newsRoutes,
  ];
}
