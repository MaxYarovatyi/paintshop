import type { MetadataRoute } from "next";
import { getPublicPaintings } from "@/lib/supabase/publicQueries";
import { SITE_URL } from "@/lib/site";
import { ABOUT_BODY } from "@/lib/brand";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = SITE_URL;
    const paintings = await getPublicPaintings();

    const staticPages = ["", "/gallery", ...(ABOUT_BODY ? ["/about"] : []), "/contact"].map((path)=> ({
        url: `${baseUrl}${path}`,
    }));

    const paintingPages = paintings.map((p)=> ({
        url: `${baseUrl}/paintings/${p.slug}`,
        lastModified: p.updatedAt
    }))

    return [...staticPages, ...paintingPages];
}