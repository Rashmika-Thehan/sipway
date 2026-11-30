import type { MetadataRoute } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { siteConfig } from "@/lib/site-config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const supabase = createPublicClient();
    const { data } = await supabase.from("courses").select("slug").eq("status", "published");

    const pages = ["", "/courses", "/terms", "/privacy", "/refunds"].map((path) => ({
        url: `${siteConfig.url}${path}`,
    }));
    const courses = (data ?? []).map((course) => ({
        url: `${siteConfig.url}/courses/${course.slug}`,
    }));

    return [...pages, ...courses];
}