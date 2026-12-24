"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"
import { apiEndpoint } from "@/lib/apiEndpoint"

const sessionKey = "portfolio-visitor-session"
const visitKey = "portfolio-visitor-activity"

function createSessionId() {
  if (crypto.randomUUID) return crypto.randomUUID()
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return [...bytes].map(value => value.toString(16).padStart(2, "0")).join("")
}

function pageName(pathname, hash = "") {
  if (pathname === "/lab") return "Engineering Lab"
  if (pathname === "/contact") return "Contact"
  if (pathname === "/work" || pathname.startsWith("/work/")) return "Projects"
  if (hash === "#about") return "About"
  if (hash === "#work") return "Projects"
  if (hash === "#what-i-can-do" || pathname === "/stack") return "Skills"
  if (hash === "#experience") return "Experience"
  if (hash === "#certifications" || pathname === "/certifications") return "Certifications"
  if (hash === "#education") return "Education"
  return pathname === "/" ? "Home" : pathname
}

export default function VisitorTracker() {
  const pathname = usePathname()
  const pathnameRef = useRef(pathname)
  pathnameRef.current = pathname

  useEffect(() => {
    let activity
    let internalNavigationStarted = false
    try {
      activity = JSON.parse(sessionStorage.getItem(visitKey) || "null")
      if (!activity) {
        const sessionId = sessionStorage.getItem(sessionKey) || createSessionId()
        sessionStorage.setItem(sessionKey, sessionId)
        activity = { sessionId, startedAt: Date.now(), landingPage: pathnameRef.current || "/", pages: [pageName(pathnameRef.current || "/", window.location.hash)], resumeClicked: false, sent: false }
        sessionStorage.setItem(visitKey, JSON.stringify(activity))
      }
    } catch { return }

    const readActivity = () => { try { return JSON.parse(sessionStorage.getItem(visitKey) || "null") } catch { return null } }
    const save = current => { try { sessionStorage.setItem(visitKey, JSON.stringify(current)) } catch {} }
    const recordPage = (path, hash = "") => {
      const current = readActivity()
      if (!current || current.sent) return
      const name = pageName(path, hash)
      if (name === pageName(current.landingPage) && current.pages.length === 0) return
      if (current.pages.at(-1) !== name) { current.pages.push(name); current.pages = current.pages.slice(-20); save(current) }
    }
    const onHashChange = () => recordPage(pathnameRef.current || "/", window.location.hash)
    const onNavigate = event => {
      if (event.navigationType === "reload" || event.destination?.sameOrigin) {
        internalNavigationStarted = true
        window.setTimeout(() => { internalNavigationStarted = false }, 1500)
      }
    }
    const onClick = event => {
      if (!(event.target instanceof Element)) return
      const link = event.target.closest("a[href]")
      if (link && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && link.target !== "_blank") {
        try {
          const destination = new URL(link.href, window.location.href)
          if (destination.origin === window.location.origin && destination.pathname !== window.location.pathname) {
            internalNavigationStarted = true
            window.setTimeout(() => { internalNavigationStarted = false }, 1500)
          }
        } catch {}
      }
      if (link?.matches('a[href*="/resume/"]')) {
        const current = readActivity()
        if (!current || current.sent) return
        current.resumeClicked = true
        save(current)
      }
    }
    const onPageHide = () => {
      if (internalNavigationStarted) return
      const current = readActivity()
      if (!current || current.sent) return
      current.sent = true
      save(current)
      const body = JSON.stringify({
        sessionId: current.sessionId,
        page: current.landingPage,
        source: document.referrer.slice(0, 1000),
        pages: current.pages,
        durationSeconds: Math.max(0, Math.floor((Date.now() - current.startedAt) / 1000)),
        resumeClicked: current.resumeClicked,
      })
      fetch(apiEndpoint("/api/visitor"), { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {})
    }

    window.addEventListener("hashchange", onHashChange)
    window.addEventListener("pagehide", onPageHide)
    document.addEventListener("click", onClick, true)
    window.navigation?.addEventListener("navigate", onNavigate)
    return () => {
      window.removeEventListener("hashchange", onHashChange)
      window.removeEventListener("pagehide", onPageHide)
      document.removeEventListener("click", onClick, true)
      window.navigation?.removeEventListener("navigate", onNavigate)
    }
  }, [])

  useEffect(() => {
    if (!pathname) return
    try {
      const activity = JSON.parse(sessionStorage.getItem(visitKey) || "null")
      if (!activity || activity.sent) return
      const name = pageName(pathname, window.location.hash)
      if (pathname === activity.landingPage && activity.pages.length === 0) return
      if (activity.pages.at(-1) !== name) {
        activity.pages.push(name)
        activity.pages = activity.pages.slice(-20)
        sessionStorage.setItem(visitKey, JSON.stringify(activity))
      }
    } catch {}
  }, [pathname])

  return null
}
