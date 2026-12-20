const apiOrigin = process.env.NEXT_PUBLIC_API_ORIGIN?.replace(/\/+$/, "")

export function apiEndpoint(path) {
  return apiOrigin ? `${apiOrigin}${path}` : path
}
