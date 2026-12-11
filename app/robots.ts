import type { MetadataRoute } from "next";

/** 全站不公开：robots.txt 只允许 Disallow: /，不生成 sitemap（17 章）。 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      disallow: "/",
    },
  };
}
