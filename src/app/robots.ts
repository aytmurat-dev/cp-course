import type { MetadataRoute } from "next";

/** Ochiq sahifalar — bosh sahifa va maxfiylik; qolgani login ortida. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: ["/$", "/privacy"], disallow: "/" } };
}
