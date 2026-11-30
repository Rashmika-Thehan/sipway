import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

// Course pages are added here when the course page exists.
export default function sitemap(): MetadataRoute.Sitemap {
    return ["", "/terms", "/privacy", "/refunds"].map((path) => ({ url: `${siteConfig.url}${path}` }));
}