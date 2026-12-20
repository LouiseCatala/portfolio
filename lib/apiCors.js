const allowedOrigins = new Set([
  "https://catala-portfolio.vercel.app",
  "https://louisecatala.github.io",
  ...(process.env.PORTFOLIO_ALLOWED_ORIGINS || "")
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean)
])

export function isAllowedOrigin(origin) {
  if (!origin) return false
  try {
    return allowedOrigins.has(new URL(origin).origin)
  } catch {
    return false
  }
}

export function apiCorsHeaders(origin, methods) {
  if (!isAllowedOrigin(origin)) return {}
  return {
    "Access-Control-Allow-Origin": new URL(origin).origin,
    "Access-Control-Allow-Methods": methods,
    "Access-Control-Allow-Headers": "Accept, Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  }
}
