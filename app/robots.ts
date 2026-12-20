import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Private pages stay out of search; the sign-up page and every public page stay open. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{
      userAgent: "*",
      allow: ["/", "/owner/signup"],
      disallow: ["/admin", "/api/", "/owner$", "/owner/login", "/owner/pg", "/beds/", "/report", "/reviews", "/waitlist"],
    }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
