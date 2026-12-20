import { projects } from "@/data/content"

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://louisecatala.github.io"

export const dynamic = "force-static"

export default function sitemap() {
  const pages = [
    ["/", 1],
    ["/work", 0.9],
    ["/lab", 0.8],
    ["/stack", 0.8],
    ["/certifications", 0.7],
    ["/contact", 0.6]
  ]

  return [
    ...pages.map(([path, priority]) => ({
      url: `${baseUrl}${path}`,
      changeFrequency: "monthly",
      priority
    })),
    ...projects.map(project => ({
      url: `${baseUrl}/work/${project.slug}`,
      changeFrequency: "monthly",
      priority: 0.7
    }))
  ]
}
