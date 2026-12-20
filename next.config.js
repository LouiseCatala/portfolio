/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  outputFileTracingRoot: __dirname,
  ...(process.env.GITHUB_PAGES === "true" ? { distDir: ".next-pages" } : {}),
  ...(process.env.GITHUB_PAGES === "true" ? { output: "export", trailingSlash: true } : {}),
  images: { unoptimized: process.env.GITHUB_PAGES === "true" },
}

module.exports = nextConfig
