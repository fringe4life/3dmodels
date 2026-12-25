import type { MetadataRoute } from "next";
import { ENV } from "varlock/env";

const robots = (): MetadataRoute.Robots => ({
  rules: {
    allow: "/",
    // `/users/` is one person's collection: a path with no page for a crawler.
    disallow: ["/api/", "/signin", "/signup", "/users/"],
    userAgent: "*",
  },
  sitemap: ENV.NEXT_PUBLIC_SITE_URL
    ? `${ENV.NEXT_PUBLIC_SITE_URL}/sitemap.xml`
    : undefined,
});

export default robots;
