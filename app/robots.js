const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://louisecatala.github.io"

export const dynamic = "force-static"

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl
  }
}
