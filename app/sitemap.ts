import type { MetadataRoute } from "next";
import { ALL_ILJU } from "@/lib/ilju";
import { siteUrl } from "@/lib/siteUrl";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/ilju`, changeFrequency: "monthly", priority: 0.8 },
    ...ALL_ILJU.map((i) => ({ url: `${base}/ilju/${i.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.1 },
    { url: `${base}/refund`, changeFrequency: "yearly", priority: 0.1 },
  ];
}
