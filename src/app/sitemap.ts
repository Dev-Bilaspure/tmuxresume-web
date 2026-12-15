import type { MetadataRoute } from "next";
import { docHref, pages } from "@/lib/docs-nav";

export const dynamic = "force-static";

const site = "https://tmuxresume.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site, changeFrequency: "monthly", priority: 1 },
    ...pages.map(({ slug }) => ({
      url: `${site}${docHref(slug)}`,
      changeFrequency: "monthly" as const,
      priority: slug ? 0.7 : 0.8,
    })),
  ];
}
