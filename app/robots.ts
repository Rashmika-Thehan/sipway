import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: ["/my-courses", "/admin", "/api", "/auth", "/reset-password", "/learn", "/account"],
        },
        sitemap: `${siteConfig.url}/sitemap.xml`,
    };
}