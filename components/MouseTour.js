"use client"

import { useEffect, useRef, useState } from "react"

const steps = [
  // Coordinates are viewport CSS pixels. Times are milliseconds.
  {
    selector: ".hero-copy h1", // greeting
    x: 1150,
    y: 570,
    travelTime: 655,
    overshootTime: 1000,
    stopTime: 2700,
    text: "Hey, I’m Louise your website tour guide. Welcome to my Website!",
  },
  {
    selector: '.hero-copy a[href="#work"]',
    followScroll: true,
    followTarget: true,
    x: 935,
    y: 580,
    travelTime: 400,
    overshootTime: 1000,
    stopTime: 3000,
    text: "See my projects here.",
  },
  {
    selector: '.links a[href="#work"]',
    x: 79,
    y: 117,
    travelTime: 1200,
    overshootTime: 1000,
    stopTime: 2300,
    text: "And here.",
  },
  {
    selector: '[data-tour-project="kawing"]',
    followTarget: true,
    travelTime: 1065,
    overshootTime: 1000,
    stopTime: 3000,
    text: "This is my college thesis.",
  },
  {
    selector: '#work .head-row a[href="/work"]',
    followScroll: true,
    targetXFraction: 0.22,
    targetYFraction: 0.88,
    bubbleOffsetY: 50,
    travelTime: 750,
    overshootTime: 1000,
    stopTime: 3000,
    text: "Look for all of my projects here",
  },

  {
    selector: '.links a[href="#what-i-can-do"]',
    x: 86,
    y: 164,
    travelTime: 1000,
    overshootTime: 1000,
    stopTime: 2100,
    text: "Explore my technical skills.",
  },
  {
    selector: '.links a[href="#about"]',
    x: 81,
    y: 209,
    travelTime: 400,
    overshootTime: 1000,
    stopTime: 2100,
    text: "Get to know me a little better.",
  },
  {
    selector: '.links a[href="#experience"]',
    x: 124,
    y: 253,
    travelTime: 400,
    overshootTime: 1000,
    stopTime: 2100,
    text: "See my work experience here.",
  },
  {
    selector: '.links a[href="#certifications"]',
    x: 150,
    y: 299,
    travelTime: 400,
    overshootTime: 1000,
    stopTime: 2100,
    text: "See my certificates here.",
  },
  {
    selector: '.links a[href="#education"]',
    x: 115,
    y: 345,
    travelTime: 400,
    overshootTime: 1000,
    stopTime: 2100,
    text: "Here’s my educational background.",
  },
  {
    selector: '.theme-control .theme-option[aria-label="Dark theme"]',
    x: 112,
    y: 597,
    travelTime: 655,
    overshootTime: 1000,
    stopTime: 800,
    text: "Switch between light and dark mode here.",
  },
  {
    selector: '.theme-control .theme-option[aria-label="Light theme"]',
    x: 81,
    y: 597,
    travelTime: 200,
    overshootTime: 1000,
    stopTime: 200,
    keepBubbleOpen: true,
    text: "Switch between light and dark mode here.",
  },
  {
    selector: '.theme-control .theme-option[aria-label="System theme"]',
    x: 44,
    y: 597,
    travelTime: 200,
    overshootTime: 1000,
    stopTime: 800,
    keepBubbleOpen: true,
    text: "Switch between light and dark mode here.",
  },
  {
    selector: ".hire",
    x: 190,
    y: 654,
    travelTime: 403,
    overshootTime: 1000,
    stopTime: 2200,
    text: "Let’s work together. Reach me here!",
  },
  {
    selector: ".hero-copy h1", // exit
    x: 774,
    y: 385,
    travelTime: 805,
    overshootTime: 1000,
    stopTime: 2300,
    text: "That’s the end of the tour. Enjoy your stay!✌️",
  },
  { exit: true, travelTime: 1035, text: "" },
]

export default function MouseTour() {
  const [eligible, setEligible] = useState(false)
  const [running, setRunning] = useState(false)
  const [run, setRun] = useState(0)
  const [announcement, setAnnouncement] = useState("")
  const cursor = useRef(null)
  const bubble = useRef(null)
  const text = useRef(null)

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)")
    const sync = () => {
      setEligible(media.matches)
      if (!media.matches) { setRunning(false); return }
      let hasPlayed = false
      try { hasPlayed = window.sessionStorage.getItem("portfolio-mouse-tour-played") === "true" } catch {}
      if (!hasPlayed) {
        try { window.sessionStorage.setItem("portfolio-mouse-tour-played", "true") } catch {}
        setRunning(true)
      }
    }
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])

  useEffect(() => {
    if (!running || !eligible) return
    const measureText = document.createElement("span")
    const textStyle = getComputedStyle(text.current)
    measureText.style.cssText = `position:fixed;left:-10000px;top:0;display:inline-block;visibility:hidden;white-space:pre;font:${textStyle.font};letter-spacing:${textStyle.letterSpacing};word-spacing:${textStyle.wordSpacing}`
    document.body.appendChild(measureText)
    let frame, index = 0, elapsed = 0, previous = 0, typed = -1, announced = false, pointedTarget = null
    let from = { x: window.innerWidth + 40, y: window.innerHeight * .4 }
    let shown = { ...from }
    setAnnouncement("")

    let focusStarted = false, scrollWait = 0
    const releaseFocus = () => window.dispatchEvent(new CustomEvent("tour-kawing", { detail: false }))
    const advance = () => {
      if (focusStarted && steps[index]?.selector === '[data-tour-project="kawing"]') releaseFocus()
      focusStarted = false
      scrollWait = 0
      index += 1
      elapsed = 0
      typed = -1
      announced = false
      from = { ...shown }
    }
    const onKey = event => {
      if (event.key === "Escape" && document.body.dataset.terminalOpen !== "true") setRunning(false)
    }
    window.addEventListener("keydown", onKey)

    const animate = now => {
      const dt = previous ? Math.min(now - previous, 50) : 0
      previous = now
      if (document.hidden) { frame = requestAnimationFrame(animate); return }
      if (document.body.dataset.terminalOpen === "true") { frame = requestAnimationFrame(animate); return }
      if (index >= steps.length) { setRunning(false); return }
      const current = steps[index]
      const isExit = Boolean(current.exit)
      const followsScroll = Boolean(current.followScroll || current.followTarget)
      const target = current.selector ? document.querySelector(current.selector) : null
      if (current.followTarget && !focusStarted && target) {
        focusStarted = true
        if (current.selector === '[data-tour-project="kawing"]') {
          window.dispatchEvent(new CustomEvent("tour-kawing", { detail: true }))
          document.querySelector("#work .album")?.scrollIntoView({ behavior: "smooth", block: "center" })
        } else if (window.scrollY > 0) {
          target.scrollIntoView({ behavior: "smooth", block: "center" })
        }
      }
      if (current.followTarget && scrollWait < 1000) {
        scrollWait += dt
        frame = requestAnimationFrame(animate)
        return
      }
      const rect = target?.getBoundingClientRect()
      const isHeroTarget = current.selector === ".hero-copy h1"
      if (current.selector && (!rect || !rect.width)) {
        advance()
        frame = requestAnimationFrame(animate)
        return
      }
      if (cursor.current) cursor.current.style.visibility = ""
      if (followsScroll && rect && (rect.bottom < 0 || rect.top > window.innerHeight)) {
        if (cursor.current) cursor.current.style.visibility = "hidden"
        frame = requestAnimationFrame(animate)
        return
      }
      if (current.selector && !current.followTarget && !isHeroTarget && (rect.bottom < 0 || rect.top > window.innerHeight)) {
        advance()
        frame = requestAnimationFrame(animate)
        return
      }
      elapsed += dt
      const goal = isExit
        ? { x: window.innerWidth + 80, y: from.y }
        : rect
        ? {
            x: followsScroll ? rect.left + rect.width * (current.targetXFraction ?? .72) : current.x ?? rect.left + (current.center ? rect.width / 2 : 0),
            y: followsScroll ? rect.top + rect.height * (current.targetYFraction ?? .65) : current.y ?? rect.top + (current.center ? rect.height / 2 : 0),
          }
        : { x: window.innerWidth * .52, y: window.innerHeight * .4 }
      const travelDuration = current.travelTime
      const progress = Math.min(elapsed / travelDuration, 1)
      const nextPointedTarget = !isExit && progress >= 1 ? target : null
      if (pointedTarget !== nextPointedTarget) {
        pointedTarget?.classList.remove("tour-pointed")
        nextPointedTarget?.classList.add("tour-pointed")
        pointedTarget = nextPointedTarget
      }
      const travelProgress = 1 - (1 - progress) ** 2
      const deltaX = goal.x - from.x
      const deltaY = goal.y - from.y
      const distance = Math.hypot(deltaX, deltaY)
      const bounceProgress = Math.min(1, Math.max(0, (elapsed - travelDuration) / (current.overshootTime ?? 420)))
      const bounce = isExit ? 0 : Math.sin(bounceProgress * Math.PI) * 4
      const loopProgress = isExit ? 0 : (Math.max(0, elapsed - travelDuration) / 3000) % 1
      const loopSide = loopProgress * 4
      const loopWidth = 4
      const loopHeight = 3
      const loopX = loopSide < 1 ? loopSide * loopWidth : loopSide < 2 ? loopWidth : loopSide < 3 ? (3 - loopSide) * loopWidth : 0
      const loopY = loopSide < 1 ? 0 : loopSide < 2 ? (loopSide - 1) * loopHeight : loopSide < 3 ? loopHeight : (4 - loopSide) * loopHeight
      shown = {
        x: from.x + deltaX * travelProgress + (distance ? deltaX / distance : 0) * bounce + loopX,
        y: from.y + deltaY * travelProgress + (distance ? deltaY / distance : 0) * bounce + loopY,
      }
      if (cursor.current) {
        cursor.current.style.setProperty("--tour-bubble-offset-y", `${current.bubbleOffsetY ?? 0}px`)
        cursor.current.style.transform = `translate3d(${shown.x}px, ${shown.y}px, 0)`
        cursor.current.classList.toggle("tour-moving", progress < 1 && !current.keepBubbleOpen)
        const width = bubble.current?.offsetWidth || 190
        cursor.current.classList.toggle("tour-left", shown.x + width + 34 > window.innerWidth)
        cursor.current.classList.toggle("tour-exiting", isExit)
      }
      const count = current.keepBubbleOpen
        ? current.text.length
        : Math.min(current.text.length, Math.max(0, Math.floor((elapsed - travelDuration) / 26)))
      if (count !== typed) {
        typed = count
        if (text.current) {
          const currentText = current.text.slice(0, count)
          text.current.textContent = currentText
          measureText.textContent = currentText
          const nameRange = document.createRange()
          nameRange.selectNodeContents(bubble.current.querySelector(".tour-name"))
          const nameWidth = nameRange.getBoundingClientRect().width
          const bubbleStyle = bubble.current && getComputedStyle(bubble.current)
          const padding = bubbleStyle ? parseFloat(bubbleStyle.paddingLeft) + parseFloat(bubbleStyle.paddingRight) : 0
          const maxWidth = Math.min(520, window.innerWidth - 40)
          const messageWidth = currentText ? measureText.getBoundingClientRect().width + 4 : 0
          const desiredWidth = Math.ceil(Math.max(nameWidth, messageWidth) + padding)
          bubble.current.style.width = `${Math.min(desiredWidth, maxWidth)}px`
        }
      }
      if (count === current.text.length && !announced) { announced = true; setAnnouncement(current.text) }
      if (isExit && elapsed >= travelDuration) { setRunning(false); return }
      const typingDuration = current.keepBubbleOpen ? 0 : current.text.length * 26
      if (!isExit && elapsed >= travelDuration + typingDuration + current.stopTime) advance()
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => {
      releaseFocus()
      cancelAnimationFrame(frame)
      window.removeEventListener("keydown", onKey)
      pointedTarget?.classList.remove("tour-pointed")
      measureText.remove()
    }
  }, [running, eligible, run])

  if (!eligible) return null
  const start = () => {
    try { window.sessionStorage.setItem("portfolio-mouse-tour-played", "true") } catch {}
    setRun(value => value + 1)
    setRunning(true)
  }
  return <>
    {running && <div className="tour-cursor" ref={cursor} aria-hidden="true">
      <svg className="tour-arrow" viewBox="0 0 32 32"><path className="tour-arrow-outline" d="M6 5L26 13L17.5 15.5L14 26Z" /><path className="tour-arrow-fill" d="M6 5L26 13L17.5 15.5L14 26Z" /></svg>
      <div className="tour-bubble" ref={bubble}><span className="tour-name">Louise</span><p ref={text} /></div>
    </div>}
    {!running && <div className="tour-controls" role="group" aria-label="Portfolio tour">
      <button type="button" onClick={start}><span aria-hidden="true">↻</span> take the tour again</button>
    </div>}
    <p className="tour-announcement" role="status" aria-live="polite">{running ? announcement : ""}</p>
  </>
}
