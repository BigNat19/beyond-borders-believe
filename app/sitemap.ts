import type { MetadataRoute } from "next";
import { absolute } from "@/lib/asset";
import { getContent, navItems } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const c = getContent();
  const paths = ["/", ...navItems(c).map((i) => i.href)];
  return paths.map((p) => ({
    url: absolute(p),
    lastModified: c.fundraising.updatedAt,
    changeFrequency: p === "/results/" ? "weekly" : "monthly",
    priority: p === "/" ? 1 : 0.7,
  }));
}
