"use client"
import { useEffect, useRef, useState } from "react"
import { nav } from "@/data/content"
import { prepareTypingSound } from "@/lib/typingSound"
import TerminalPage from "@/components/TerminalPage"

const THEME_WIPE_DURATION_MS = 550
const THEME_WIPE_DIRECTION = "left-to-right"

function NavIcon({ label }) {
  const value = label.toLowerCase()
  let shape

  if (value.includes("playground")) {
    shape = <><path d="M4 17h16M6 17l3-10h6l3 10M9 11h6M12 7V4m-2-1h4" /><circle cx="12" cy="14" r="1" /></>
  } else if (value.includes("terminal")) {
    shape = <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m7 9 3 3-3 3m6 0h4" /></>
  } else if (value.includes("work") || value.includes("web")) {
    shape = <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>
  } else if (value.includes("skill")) {
    shape = <><path d="m12 3 1.6 5.1L19 10l-5.4 1.8L12 17l-1.7-5.2L5 10l5.3-1.9L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></>
  } else if (value.includes("about")) {
    shape = <><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-1.5a7 7 0 0 1 14 0V21H5Z" /></>
  } else if (value.includes("experience")) {
    shape = <><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4m8-4v4M4 10h16M8 14h3m-3 3h7" /></>
  } else if (value.includes("cert")) {
    shape = <><circle cx="12" cy="9" r="6" /><path d="m8.5 14-1 7 4.5-2.5 4.5 2.5-1-7" /><path d="m10 9 1.3 1.3L14.5 7" /></>
  } else if (value.includes("education")) {
    shape = <><path d="m2 9 10-5 10 5-10 5L2 9Z" /><path d="M6 11v5c3.5 3 8.5 3 12 0v-5M22 9v6" /></>
  } else if (value.includes("cad")) {
    shape = <><path d="M4 5.5 12 2l8 3.5v13L12 22l-8-3.5v-13Z" /><path d="m4.5 6 7.5 3.5L19.5 6M12 10v11" /></>
  } else {
    shape = <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 9h3v3H7zm7 0h3v3h-3zm-7 5h3v2H7zm7 0h3v2h-3zM10 10.5h4m-5.5 1.5v2m7-2v2" /></>
  }

  return <svg className="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shape}</svg>
}

function ThemeIcon({ mode }) {
  if (mode === "system") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="1.5" /><path d="M8 21h8m-4-4v4" /></svg>
  if (mode === "light") return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></svg>
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5 8.5 8.5 0 1 0 20.5 15.2Z" /></svg>
}

function VolumeIcon({ muted }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z" />
    {muted
      ? <path d="m16 9 5 6m0-6-5 6" />
      : <><path className="sound-wave" d="M16 9a5 5 0 0 1 0 6" /><path className="sound-wave" d="M19.4 5.6a9 9 0 0 1 0 12.8" /></>}
  </svg>
}

function ContactIcon() {
  return <svg className="nav-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
}

export default function Navig({ items = nav, brandHref = "#top", contactHref = "/contact", compact = false, playgroundNav = false }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [themeMode, setThemeMode] = useState("system")
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [terminalOpen, setTerminalOpen] = useState(false)
  const [activeHash, setActiveHash] = useState("")
  const themeModeRef = useRef("system")

  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme")
      if (["system", "light", "dark"].includes(saved)) { setThemeMode(saved); themeModeRef.current = saved }
      const savedSound = localStorage.getItem("interface-sounds")
      const enabled = savedSound === "true"
      document.documentElement.dataset.soundEnabled = String(enabled)
      setSoundEnabled(enabled)
    } catch {}
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = event => event.key === "Escape" && setMenuOpen(false)
    window.addEventListener("keydown", closeOnEscape)
    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [menuOpen])

  useEffect(() => {
    if (!playgroundNav) return
    const updateHash = () => setActiveHash(window.location.hash || "#logic")
    updateHash()
    window.addEventListener("hashchange", updateHash)
    window.addEventListener("popstate", updateHash)
    return () => { window.removeEventListener("hashchange", updateHash); window.removeEventListener("popstate", updateHash) }
  }, [playgroundNav])

  const chooseTheme = mode => {
    if (mode === themeMode) return
    const root = document.documentElement
    const changeTheme = () => {
      themeModeRef.current = mode
      root.dataset.theme = mode
      try { localStorage.setItem("theme", mode) } catch {}
      setThemeMode(mode)
    }
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      changeTheme()
      return
    }
    root.classList.add("theme-wiping")
    const transition = document.startViewTransition(changeTheme)
    transition.ready.then(() => {
      const from = THEME_WIPE_DIRECTION === "right-to-left" ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)"
      root.animate({ clipPath: [from, "inset(0 0 0 0)"] }, { duration: THEME_WIPE_DURATION_MS, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" })
    }).catch(() => {})
    transition.finished.finally(() => root.classList.remove("theme-wiping"))
  }

  const toggleSounds = () => {
    const enabled = !soundEnabled
    if (enabled) prepareTypingSound()
    setSoundEnabled(enabled)
    document.documentElement.dataset.soundEnabled = String(enabled)
    try { localStorage.setItem("interface-sounds", String(enabled)) } catch {}
  }

  return (
    <>
    <header className={`nav ${scrolled ? "scrolled" : ""} ${compact ? "nav-compact" : ""} ${menuOpen ? "menu-open" : ""} ${playgroundNav ? "nav-playground" : ""}`}>
      <div className="nav-row">
        <a href={brandHref} className="brand" aria-label="Louise Catala home" onClick={() => setMenuOpen(false)}>
          <span className="logo" aria-hidden="true">O</span><span className="brand-name">LOUISE</span>
        </a>
        <button type="button" className="mobile-menu-toggle" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(open => !open)}>
          <span /><span /><span />
        </button>
        <nav id="primary-navigation" className="links" aria-label="Primary">
          {items.map(([label, href]) => <a key={href} href={href} aria-current={playgroundNav && activeHash === href ? "location" : undefined} onClick={() => setMenuOpen(false)}><NavIcon label={label} /><span className="nav-label">{label}</span></a>)}
          {!playgroundNav && <>
            <div className="nav-divider nav-links-divider" aria-hidden="true" />
            <a href="/lab" className="sidebar-action playground-link" onClick={() => setMenuOpen(false)}><NavIcon label="Playground" /><span className="nav-label">Engineering Lab</span></a>
            <button type="button" className="sidebar-action terminal" onClick={() => { setMenuOpen(false); prepareTypingSound(); setTerminalOpen(true) }}><NavIcon label="Terminal" /><span className="nav-label">Terminal</span></button>
          </>}
        </nav>
        <div className="nav-right">
          <div className="nav-preferences">
            <div className="theme-control" role="group" aria-label="Color theme">
              {["system", "light", "dark"].map(mode => <button key={mode} type="button" className={`theme-option ${themeMode === mode ? "is-selected" : ""}`} aria-label={`${mode[0].toUpperCase()}${mode.slice(1)} theme`} aria-pressed={themeMode === mode} title={`${mode[0].toUpperCase()}${mode.slice(1)}`} onClick={() => chooseTheme(mode)}><ThemeIcon mode={mode} /></button>)}
            </div>
            <button type="button" className={`theme-option sound-toggle ${soundEnabled ? "is-selected" : ""}`} aria-label={soundEnabled ? "Turn interface sounds off" : "Turn interface sounds on"} aria-pressed={soundEnabled} title={soundEnabled ? "Turn interface sounds off" : "Turn interface sounds on"} onClick={toggleSounds}><VolumeIcon muted={!soundEnabled} /></button>
          </div>
          <div className="nav-divider" aria-hidden="true" />
          <a href={contactHref} className="sidebar-action hire" onClick={() => setMenuOpen(false)}><ContactIcon /><span>Hire Me</span></a>
        </div>
      </div>
    </header>
      {!playgroundNav && <TerminalPage open={terminalOpen} onClose={() => setTerminalOpen(false)} themeModeRef={themeModeRef} />}
    </>
  )
}
