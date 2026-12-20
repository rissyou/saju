import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/siteUrl";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // 개인 결과·결제 화면과 API는 색인하지 않는다
      disallow: ["/result", "/gunghap/result", "/account", "/pay/", "/api/"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
