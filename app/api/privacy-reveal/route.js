import { apiCorsHeaders, isAllowedOrigin } from "@/lib/apiCors"

export const dynamic = "force-dynamic"
export const revalidate = 0

export function OPTIONS(request) {
  const origin = request.headers.get("origin")
  if (!isAllowedOrigin(origin)) return new Response(null, { status: 403 })
  return new Response(null, { status: 204, headers: apiCorsHeaders(origin, "GET, OPTIONS") })
}

function readHeader(headers, name, maxLength = 100) {
  const value = headers.get(name)?.trim()
  return value && value.length <= maxLength ? value : null
}

function decodeCity(value) {
  if (!value) return null
  try { return decodeURIComponent(value).slice(0, 100) } catch { return value.slice(0, 100) }
}

export function GET(request) {
  const origin = request.headers.get("origin")
  if (origin && !isAllowedOrigin(origin)) return Response.json({ ok: false, error: "Request not allowed." }, { status: 403 })
  const headers = request.headers
  const ip = readHeader(headers, "x-forwarded-for", 200)?.split(",")[0].trim() || null
  const countryCode = readHeader(headers, "x-vercel-ip-country", 2)?.toUpperCase()
  let country = countryCode
  try { if (countryCode) country = new Intl.DisplayNames(["en"], { type: "region" }).of(countryCode) || countryCode } catch {}
  const rawLatitude = readHeader(headers, "x-vercel-ip-latitude", 20)
  const rawLongitude = readHeader(headers, "x-vercel-ip-longitude", 20)
  const latitude = rawLatitude === null ? null : Number(rawLatitude)
  const longitude = rawLongitude === null ? null : Number(rawLongitude)
  const timezone = readHeader(headers, "x-vercel-ip-timezone", 64)

  return Response.json({
    ip,
    city: decodeCity(readHeader(headers, "x-vercel-ip-city")),
    region: readHeader(headers, "x-vercel-ip-country-region", 3),
    country,
    latitude: Number.isFinite(latitude) && latitude >= -90 && latitude <= 90 ? latitude.toFixed(2) : null,
    longitude: Number.isFinite(longitude) && longitude >= -180 && longitude <= 180 ? longitude.toFixed(2) : null,
    timezone,
  }, { headers: { ...apiCorsHeaders(origin, "GET, OPTIONS"), "Cache-Control": "private, no-store, max-age=0, must-revalidate", "CDN-Cache-Control": "no-store", "Vercel-CDN-Cache-Control": "no-store" } })
}
