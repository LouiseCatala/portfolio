import { apiCorsHeaders, isAllowedOrigin } from "@/lib/apiCors"

export function OPTIONS(request) {
  const origin = request.headers.get("origin")
  if (!isAllowedOrigin(origin)) return new Response(null, { status: 403 })
  return new Response(null, { status: 204, headers: apiCorsHeaders(origin, "POST, OPTIONS") })
}

export async function POST(req) {
  const origin = req.headers.get("origin")
  if (!isAllowedOrigin(origin)) return Response.json({ ok:false, error:"Request not allowed." }, { status:403 })
  const headers = apiCorsHeaders(origin, "POST, OPTIONS")
  const url = process.env.CONTACT_ENDPOINT
  if (!url) return Response.json({ ok:false, error:"Messaging is not configured." }, { status:501, headers })
  let body
  try { body = await req.json() } catch { return Response.json({ ok:false, error:"Invalid request." }, { status:400, headers }) }
  const { name, email, message } = body || {}
  if (!name || !/^\S+@\S+\.\S+$/.test(email||"") || !message) return Response.json({ ok:false, error:"Please complete all fields." }, { status:400, headers })
  try {
    const r = await fetch(url, { method:"POST", headers:{ "Content-Type":"application/json", Accept:"application/json" }, body:JSON.stringify({ name, email, message }) })
    if (!r.ok) return Response.json({ ok:false, error:"Delivery failed." }, { status:502, headers })
    return Response.json({ ok:true }, { headers })
  } catch { return Response.json({ ok:false, error:"Delivery failed." }, { status:502, headers }) }
}
