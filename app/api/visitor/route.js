import { apiCorsHeaders, isAllowedOrigin } from "@/lib/apiCors"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const rateWindow = 10 * 60 * 1000
const maxRequestsPerWindow = 8
const sessionLifetimeSeconds = 30 * 24 * 60 * 60
const pendingLifetimeSeconds = 120
const sessionPattern = /^[0-9a-f]{32}$|^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const rateLimits = globalThis.__portfolioVisitorRateLimits || (globalThis.__portfolioVisitorRateLimits = new Map())

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character])
}

function cleanSource(value) {
  if (!value) return "Direct / not provided"
  try {
    const hostname = new URL(value).hostname.toLowerCase().replace(/^www\./, "")
    if (/(^|\.)google\.[a-z.]+$/.test(hostname)) return "Google Search"
    if (/(^|\.)bing\.com$/.test(hostname)) return "Bing Search"
    if (/(^|\.)search\.yahoo\.com$/.test(hostname) || /(^|\.)yahoo\.[a-z.]+$/.test(hostname)) return "Yahoo Search"
    if (/(^|\.)duckduckgo\.com$/.test(hostname)) return "DuckDuckGo"
    return hostname.slice(0, 200)
  } catch {
    return "Direct / not provided"
  }
}

function describeBrowser(userAgent) {
  if (/Edg\//i.test(userAgent)) return "Microsoft Edge"
  if (/OPR\//i.test(userAgent)) return "Opera"
  if (/Firefox\//i.test(userAgent)) return "Firefox"
  if (/Chrome\//i.test(userAgent)) return "Chrome"
  if (/Safari\//i.test(userAgent)) return "Safari"
  return "Unknown browser"
}

function describeDevice(userAgent) {
  if (/Android/i.test(userAgent)) return "Android"
  if (/iPhone|iPad|iPod/i.test(userAgent)) return "iOS"
  if (/Windows/i.test(userAgent)) return "Windows"
  if (/Macintosh|Mac OS X/i.test(userAgent)) return "macOS"
  if (/Linux/i.test(userAgent)) return "Linux"
  return "Unknown OS"
}

function formatDate(date) {
  try {
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Manila" }).formatToParts(date).map(part => [part.type, part.value]))
    return `${parts.month} ${parts.day}, ${parts.year} --- ${parts.hour}:${parts.minute} ${parts.dayPeriod}`
  } catch {
    return date.toISOString()
  }
}

function emailTemplate({ visitorTotal, pageUrl, dateTime, device, browser, pages, duration, resumeClicked }) {
  const faviconUrl = new URL("/favicon.png", pageUrl).toString()
  const emailIcon = name => `<img src="${escapeHtml(new URL(`/email-icons/${name}.png`, pageUrl).toString())}" width="24" height="24" alt="" style="display:block;width:24px;height:24px" />`
  const details = [
    [emailIcon("landing"), "Landing page", pageUrl],
    [emailIcon("pages"), "Pages visited", pages],
    [emailIcon("duration"), "Session duration", duration],
    [emailIcon("download"), "Download your resume?", resumeClicked ? "1" : "0"],
    [emailIcon("operating"), "Operating system", device],
    [emailIcon("globe"), "Browser", browser],
    [emailIcon("visit"), "Visit time", dateTime],
  ]
  const rows = details.map(([icon, label, value]) => `<tr><td style="width:34px;padding:10px 0;color:#68717b;font-size:24px;vertical-align:top">${icon}</td><td style="padding:9px 0 11px 9px;vertical-align:top"><div style="color:#78818b;font-size:14px;line-height:1.3">${escapeHtml(label)}</div><div style="margin-top:2px;color:#202329;font-size:17px;line-height:1.4;word-break:break-word">${escapeHtml(value)}</div></td></tr>`).join("")
  const text = `You have a new visitor!\nSomeone just discovered your portfolio.\n\n${String(visitorTotal).padStart(2, "0")} visits this year\nNew session\n\n${details.map(([, label, value]) => `${label}: ${value}`).join("\n")}`
  return {
    html: `<div style="margin:0;background:#f0f1f3;padding:20px 10px;font-family:Arial,Helvetica,sans-serif;color:#202329"><div style="max-width:620px;margin:0 auto;border:1px solid #e0e2e6;border-radius:9px;background:#fff;overflow:hidden"><div style="padding:10px;background:#171717;color:#fff"><table role="presentation" style="width:100%;border-collapse:collapse"><tr><td style="width:34px"><img src="${escapeHtml(faviconUrl)}" width="27" height="27" alt="" style="display:block;width:27px;height:27px;border-radius:8px;object-fit:cover" /></td><td><div style="font-size:18px;font-weight:700;line-height:1.35">Portfolio Monitor</div><div style="color:#b7b7b7;font-size:13px;line-height:1.35">Automated visitor notification</div></td><td style="text-align:right"><span style="display:inline-block;padding:3px 7px;border-radius:20px;background:#063719;color:#19d765;font-size:13px;font-weight:700">LIVE</span></td></tr></table></div><div style="padding:13px 10px 10px"><h1 style="margin:0;color:#202329;font-size:24px;line-height:1.35">You have a new visitor!</h1><p style="margin:3px 0 10px;color:#747a82;font-size:15px;line-height:1.4">Someone just discovered your portfolio.</p><div style="padding:12px 10px;border-radius:10px;background:#effbf3"><div style="color:#146b36;font-size:16px;font-weight:700"><span style="color:#008c3d;font-size:18px">&#9745;</span>&nbsp; Visits This Year</div><div style="margin-top:5px;color:#176d37;font-size:30px;line-height:1.2">${escapeHtml(String(visitorTotal).padStart(2, "0"))}</div><div style="margin-top:4px;color:#32814e;font-size:13px">Visits this year &middot; new session</div></div><h2 style="margin:14px 0 9px;color:#33383e;font-size:15px;font-weight:600;letter-spacing:.3px">VISIT DETAILS</h2><div style="padding:8px 10px;border:1px solid #dfe2e7;border-radius:10px"><table role="presentation" style="width:100%;border-collapse:collapse">${rows}</table></div><div style="margin-top:10px;padding:10px;border-radius:10px;background:#f1f2f4"><div style="color:#414b58;font-size:15px;font-weight:700">Portfolio activity</div><div style="margin-top:4px;color:#68717b;font-size:13px;line-height:1.4">Your portfolio is getting noticed. Keep building!</div></div><p style="margin:10px 0 0;color:#9aa1aa;text-align:center;font-size:12px;line-height:1.4">Automated notification from your Portfolio Visitor Monitoring System.</p></div></div></div>`,
    text,
  }
}

function getRateLimitKey(request) {
  const forwarded = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]
  return forwarded?.trim().slice(0, 100) || "unknown"
}

function takeRateLimit(key, now) {
  for (const [entryKey, value] of rateLimits) {
    if (now - value.startedAt >= rateWindow) rateLimits.delete(entryKey)
  }
  const current = rateLimits.get(key)
  if (current && now - current.startedAt < rateWindow) {
    if (current.count >= maxRequestsPerWindow) return false
    current.count++
  } else {
    rateLimits.set(key, { startedAt: now, count: 1 })
  }
  return true
}

async function redisCommand(command) {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error("Visitor counter is not configured")
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  })
  if (!response.ok) throw new Error("Visitor counter request failed")
  const result = await response.json()
  if (result.error) throw new Error("Visitor counter request failed")
  return result.result
}

async function registerVisitor(sessionId, visit, now) {
  const sessionKey = `portfolio:visitor:session:${sessionId}`
  const mailKey = `portfolio:visitor:email:${sessionId}`
  const year = new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "Asia/Manila" }).format(now)
  const totalKey = `portfolio:visitor:total:${year}`
  const legacyTotalKey = "portfolio:visitor:total"
  const lockToken = crypto.randomUUID()
  const script = `
    if ARGV[12] == '1' then
      redis.call('SETNX', KEYS[3], redis.call('GET', KEYS[4]) or '0')
    end
    local visit = redis.call('GET', KEYS[1])
    if not visit then
      local total = redis.call('INCR', KEYS[3])
      visit = cjson.encode({ total = total, page = ARGV[2], source = ARGV[3], device = ARGV[4], browser = ARGV[5], timestamp = ARGV[6], pages = ARGV[7], duration = ARGV[8], resumeClicked = ARGV[9] })
      redis.call('SET', KEYS[1], visit, 'EX', ARGV[1])
    end
    local emailStatus = redis.call('GET', KEYS[2])
    if emailStatus then return { visit, 0 } end
    redis.call('SET', KEYS[2], ARGV[10], 'EX', ARGV[11], 'NX')
    return { visit, 1 }
  `
  const result = await redisCommand(["EVAL", script, "4", sessionKey, mailKey, totalKey, legacyTotalKey, String(sessionLifetimeSeconds), visit.page, visit.source, visit.device, visit.browser, now.toISOString(), JSON.stringify(visit.pages), String(visit.durationSeconds), visit.resumeClicked ? "true" : "false", lockToken, String(pendingLifetimeSeconds), year === "2026" ? "1" : "0"])
  if (!Array.isArray(result) || result.length !== 2) throw new Error("Visitor counter returned an invalid result")
  const visitData = typeof result[0] === "string" ? JSON.parse(result[0]) : result[0]
  return { visitData, shouldSend: Number(result[1]) === 1, mailKey, lockToken }
}

async function updateEmailStatus(mailKey, lockToken, status) {
  const script = `
    if redis.call('GET', KEYS[1]) == ARGV[1] then
      if ARGV[2] == 'sent' then
        redis.call('SET', KEYS[1], 'sent', 'EX', ARGV[3])
      else
        redis.call('DEL', KEYS[1])
      end
      return 1
    end
    return 0
  `
  await redisCommand(["EVAL", script, "1", mailKey, lockToken, status, String(sessionLifetimeSeconds)])
}

export function OPTIONS(request) {
  const origin = request.headers.get("origin")
  if (!isAllowedOrigin(origin)) return new Response(null, { status: 403 })
  return new Response(null, { status: 204, headers: apiCorsHeaders(origin, "POST, OPTIONS") })
}

export async function POST(request) {
  const origin = request.headers.get("origin")
  let requestOrigin
  try {
    if (!isAllowedOrigin(origin)) return Response.json({ ok: false, error: "Request not allowed." }, { status: 403 })
    requestOrigin = new URL(origin).origin
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 })
  }
  const headers = apiCorsHeaders(origin, "POST, OPTIONS")

  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 415, headers })
  }
  const contentLength = Number(request.headers.get("content-length") || 0)
  if (contentLength > 4096) return Response.json({ ok: false, error: "Invalid request." }, { status: 413, headers })

  let body
  try { body = await request.json() } catch { return Response.json({ ok: false, error: "Invalid request." }, { status: 400, headers }) }
  const sessionId = typeof body?.sessionId === "string" ? body.sessionId : ""
  const page = typeof body?.page === "string" ? body.page : ""
  const rawSource = typeof body?.source === "string" ? body.source : ""
  const pages = body?.pages
  const durationSeconds = body?.durationSeconds
  const resumeClicked = body?.resumeClicked
  if (!sessionPattern.test(sessionId) || page.length > 300 || !page.startsWith("/") || page.startsWith("//") || page.includes("\\") || /[\r\n]/.test(page) || rawSource.length > 1000 || !Array.isArray(pages) || pages.length > 20 || pages.some(value => typeof value !== "string" || value.length > 80 || /[\r\n]/.test(value)) || !Number.isInteger(durationSeconds) || durationSeconds < 0 || durationSeconds > 604800 || typeof resumeClicked !== "boolean") {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400, headers })
  }

  const now = new Date()
  if (!takeRateLimit(getRateLimitKey(request), now.getTime())) return Response.json({ ok: false, error: "Please try again later." }, { status: 429, headers })

  const apiKey = process.env.RESEND_API_KEY
  const recipient = process.env.NOTIFICATION_EMAIL
  if (!apiKey || !recipient || recipient.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
    return Response.json({ ok: false, error: "Visitor notifications are unavailable." }, { status: 503, headers })
  }

  let registered
  try {
    const parsedPage = new URL(page, requestOrigin)
    if (parsedPage.origin !== requestOrigin) return Response.json({ ok: false, error: "Invalid request." }, { status: 400, headers })
    const userAgent = (request.headers.get("user-agent") || "").slice(0, 500)
    registered = await registerVisitor(sessionId, {
      page: parsedPage.pathname,
      source: cleanSource(rawSource),
      device: describeDevice(userAgent),
      browser: describeBrowser(userAgent),
      pages,
      durationSeconds,
      resumeClicked,
    }, now)
  } catch {
    return Response.json({ ok: false, error: "Visitor notification is temporarily unavailable." }, { status: 503, headers })
  }

  if (!registered.shouldSend) return Response.json({ ok: true, duplicate: true }, { headers })
  const { visitData, mailKey, lockToken } = registered
  const data = {
    visitorTotal: visitData.total,
    pageUrl: new URL(visitData.page, requestOrigin).toString(),
    dateTime: formatDate(new Date(visitData.timestamp)),
    device: visitData.device,
    browser: visitData.browser,
    pages: (JSON.parse(visitData.pages) || []).join(" - ") || (visitData.page === "/" ? "Home" : visitData.page),
    duration: `${Math.floor(Number(visitData.duration) / 60)} min ${Number(visitData.duration) % 60} sec`,
    resumeClicked: visitData.resumeClicked === "true",
  }
  const email = emailTemplate(data)

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `portfolio-visitor/${sessionId}` },
      body: JSON.stringify({
        from: "onboarding@resend.dev",
        to: [recipient],
        subject: "New Portfolio Visitor!",
        html: email.html,
        text: email.text,
      }),
    })
    if (!response.ok) {
      try { await updateEmailStatus(mailKey, lockToken, "retry") } catch {}
      return Response.json({ ok: false, error: "Notification could not be sent." }, { status: 502, headers })
    }
    try { await updateEmailStatus(mailKey, lockToken, "sent") } catch {}
    return Response.json({ ok: true, visitorTotal: visitData.total }, { headers })
  } catch {
    try { await updateEmailStatus(mailKey, lockToken, "retry") } catch {}
    return Response.json({ ok: false, error: "Notification could not be sent." }, { status: 502, headers })
  }
}
