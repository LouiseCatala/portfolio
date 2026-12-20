const baseUrl = "https://catala-portfolio.vercel.app"

export const dynamic = "force-static"

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl
  }
}
