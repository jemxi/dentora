import type { MetadataRoute } from "next"
import { siteConfig } from "@/lib/site/config"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/login", "/signup"].map((path) => ({
    url: `${siteConfig.url}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.5,
  }))
}
