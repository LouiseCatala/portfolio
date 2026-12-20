"use client"
import { useEffect, useRef, useState } from "react"
import { playTypingSound } from "@/lib/typingSound"
import { apiEndpoint } from "@/lib/apiEndpoint"

const revealLine = (text, displayTime) => ({ text, displayTime })
const revealTypingInterval = 75
const thinkingDisplayTime = 3000
const elaboratingDisplayTime = 2000

function getPrivacyRevealMessages(locationInfo) {
  const agent = navigator.userAgent
  const platform = /Windows/i.test(agent) ? "Windows" : /Mac OS/i.test(agent) ? "macOS" : /Android/i.test(agent) ? "Android" : /iPhone|iPad|iPod/i.test(agent) ? "iOS" : /Linux/i.test(agent) ? "Linux" : "an unknown platform"
  const timezone = locationInfo.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone
  let localTime = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })
  try {
    if (timezone) localTime = new Intl.DateTimeFormat("en-US", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date())
  } catch {}
  const messages = [
    revealLine(locationInfo.ip ? `your public ip: ${locationInfo.ip}` : "your public ip is unavailable in this preview", 2600),
    revealLine(locationInfo.city && locationInfo.country ? `looks like you're browsing from around ${locationInfo.city}, ${locationInfo.country}` : "your approximate location is unavailable in this preview", 3400),
  ]
  if (locationInfo.latitude != null && locationInfo.longitude != null) messages.push(revealLine(`your approximate coordinates: ${locationInfo.latitude}, ${locationInfo.longitude}`, 2800))
  if (navigator.hardwareConcurrency) messages.push(revealLine(`your ${platform} device has ${navigator.hardwareConcurrency} processor cores${navigator.deviceMemory ? ` and about ${navigator.deviceMemory}gb of memory` : "; a memory estimate isn't available"}`, 3600))
  if (timezone) messages.push(revealLine(`And it's about ${localTime.toLowerCase()} there right now`, 3400))
  messages.push(revealLine("surprised? i didn't have to ask permission for any of this", 3000))
  messages.push(revealLine("your browser shares these details with every website you visit", 3400))
  messages.push(revealLine("about your question...", 1900))
  messages.push(revealLine("I'm not gonna waste token on that one hahahaha. search it yourself :)", 4000))
  return messages
}

export default function TerminalPage({ open, onClose, themeModeRef }) {
  const [inputVisible, setInputVisible] = useState(false)
  const [isThinking, setIsThinking] = useState(false)
  const [thinkingStage, setThinkingStage] = useState("thinking...")
  const [terminalQuestion, setTerminalQuestion] = useState("")
  const [submittedQuestion, setSubmittedQuestion] = useState("")
  const [revealMessages, setRevealMessages] = useState([])
  const [revealIndex, setRevealIndex] = useState(0)
  const [revealAnnouncement, setRevealAnnouncement] = useState("")
  const [caretLeft, setCaretLeft] = useState(0)
  const [caretTop, setCaretTop] = useState(0)
  const canvas = useRef(null)
  const terminalInput = useRef(null)
  const terminalPhaseRef = useRef("intro")
  const terminalMessageRef = useRef("Ask Anything....")
  const terminalMessageStartedAtRef = useRef(0)
  useEffect(() => {
    if (!open) return
    setInputVisible(false)
    setIsThinking(false)
    setThinkingStage("thinking...")
    setTerminalQuestion("")
    setSubmittedQuestion("")
    setCaretLeft(0)
    setCaretTop(0)
    setRevealMessages([])
    setRevealIndex(0)
    setRevealAnnouncement("")
    terminalPhaseRef.current = "intro"
    terminalMessageRef.current = "Ask Anything...."
    const onKeyDown = event => event.key === "Escape" && onClose()
    document.body.style.overflow = "hidden"
    document.body.dataset.terminalOpen = "true"
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      document.body.style.overflow = ""
      delete document.body.dataset.terminalOpen
    }
  }, [open])

  useEffect(() => {
    if (!open || terminalPhaseRef.current !== "reveal" || !revealMessages.length) return
    const currentMessage = revealMessages[revealIndex]
    terminalMessageRef.current = currentMessage.text
    terminalMessageStartedAtRef.current = performance.now()
    setRevealAnnouncement(currentMessage.text)
  }, [open, revealMessages, revealIndex])

  useEffect(() => {
    if (!open || revealIndex >= revealMessages.length - 1) return
    const currentMessage = revealMessages[revealIndex]
    const typingTime = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : currentMessage.text.length * revealTypingInterval
    const timer = window.setTimeout(() => setRevealIndex(index => index + 1), typingTime + currentMessage.displayTime)
    return () => window.clearTimeout(timer)
  }, [open, revealMessages, revealIndex])

  useEffect(() => {
    if (!open || !canvas.current) return
    const surface = canvas.current
    const context = surface.getContext("2d")
    const text = "Ask Anything...."
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const mobileViewport = window.matchMedia("(max-width: 700px)")
    let portrait = window.matchMedia("(orientation: portrait)").matches
    let viewportWidth = window.innerWidth
    let width, height, cellWidth, cellHeight, offsetY, columns, rows, bits, delays, message, start, last = 0, frame, inputReady = false, soundedCount = 0, soundedMessage = ""

    const setup = () => {
      const elapsed = start == null ? 0 : performance.now() - start
      const scale = window.devicePixelRatio || 1
      width = surface.clientWidth
      height = surface.clientHeight
      viewportWidth = window.innerWidth
      if (mobileViewport.matches) {
        surface.style.width = `${width}px`
        surface.style.height = `${height}px`
      }
      surface.width = width * scale
      surface.height = height * scale
      context.setTransform(scale, 0, 0, scale, 0, 0)
      cellWidth = width < 700 ? Math.floor(width / 17) : Math.floor(width / 30)
      cellHeight = cellWidth * 1.4
      columns = Math.ceil(width / cellWidth)
      rows = Math.ceil(height / cellHeight)
      offsetY = (height - rows * cellHeight) / 2
      bits = new Uint8Array(columns * rows)
      delays = new Float32Array(columns * rows)
      message = Array(columns * rows).fill(null)
      for (let i = 0; i < bits.length; i++) { bits[i] = Math.random() < .5 ? 1 : 0; delays[i] = Math.random() }
      const messageRow = 2
      const messageColumn = 1
      const messageLines = [text]
      messageLines.forEach((line, row) => [...line].forEach((character, column) => { message[(messageRow + row) * columns + messageColumn + column] = character }))
      const fontSize = cellHeight * .75
      context.font = `bold ${fontSize}px ui-monospace, Menlo, Consolas, "Courier New", monospace`
      const characterWidth = context.measureText("A").width
      const overlay = surface.parentElement
      overlay.style.setProperty("--terminal-input-left", `${messageColumn * cellWidth + (cellWidth - characterWidth) / 2}px`)
      overlay.style.setProperty("--terminal-input-top", `${offsetY + (messageRow + messageLines.length + 1.5) * cellHeight}px`)
      overlay.style.setProperty("--terminal-input-font-size", `${fontSize}px`)
      overlay.style.setProperty("--terminal-input-letter-spacing", `${cellWidth - characterWidth}px`)
      overlay.style.setProperty("--terminal-input-line-offset", `${fontSize * .75}px`)
      overlay.style.setProperty("--terminal-cell-width", `${cellWidth}px`)
      overlay.style.setProperty("--terminal-cell-height", `${cellHeight}px`)
      start = performance.now() - elapsed
    }

    const draw = now => {
      const time = reducedMotion ? 14 : (now - start) / 1000
      const dark = themeModeRef.current === "dark" || (themeModeRef.current === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)
      const background = dark ? "#000" : "#fff"
      const foreground = dark ? "#fff" : "#111"
      if (!reducedMotion && time < 2.6 && now - last > 70) {
        last = now
        for (let k = 0; k < bits.length * .07; k++) { const i = Math.random() * bits.length | 0; bits[i] ^= 1 }
      }
      const reveal = Math.min(1, Math.max(0, (time - .8) / 1.8))
      context.fillStyle = background
      context.fillRect(0, 0, width, height)
      context.textAlign = "center"
      context.textBaseline = "middle"
      const fontSize = cellHeight * .75
      if (terminalPhaseRef.current === "thinking") {
        frame = requestAnimationFrame(draw)
        return
      }
      if (terminalPhaseRef.current === "reveal") {
        const message = terminalMessageRef.current
        const typedCharacters = reducedMotion ? message.length : Math.floor((now - terminalMessageStartedAtRef.current) / revealTypingInterval)
        if (soundedMessage !== message) { soundedMessage = message; soundedCount = 0 }
        const soundLimit = Math.min(typedCharacters, message.length)
        if (soundLimit - soundedCount > 3) soundedCount = soundLimit - 1
        while (soundedCount < soundLimit) {
          if (message[soundedCount] !== " ") playTypingSound()
          soundedCount++
        }
        const transition = reducedMotion ? 1 : Math.min(1, Math.max(0, (now - terminalMessageStartedAtRef.current) / 280))
        context.font = `bold ${fontSize}px ui-monospace, Menlo, Consolas, "Courier New", monospace`
        context.fillStyle = foreground
        context.globalAlpha = transition
        const maxCharacters = Math.max(8, columns - 2)
        const lines = []
        let line = ""
        for (const word of terminalMessageRef.current.split(/\s+/)) {
          if (word.length > maxCharacters) {
            if (line) { lines.push(line); line = "" }
            let part = word
            while (part.length > maxCharacters) { lines.push(part.slice(0, maxCharacters)); part = part.slice(maxCharacters) }
            line = part
            continue
          }
          const nextLine = line ? `${line} ${word}` : word
          if (nextLine.length > maxCharacters && line) { lines.push(line); line = word }
          else line = nextLine
        }
        if (line) lines.push(line)
        let characterIndex = 0
        lines.slice(0, Math.max(1, rows - 4)).forEach((messageLine, row) => {
          [...messageLine].forEach((character, column) => {
            if (characterIndex < typedCharacters && character !== " ") context.fillText(character, (column + 1) * cellWidth + cellWidth / 2, offsetY + (row + 2) * cellHeight + cellHeight / 2 - (1 - transition) * 8)
            characterIndex++
          })
        })
        context.globalAlpha = 1
        frame = requestAnimationFrame(draw)
        return
      }
      for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
        const i = row * columns + column
        const x = column * cellWidth + cellWidth / 2
        const y = offsetY + row * cellHeight + cellHeight / 2
        if (message[i] !== null && message[i] !== " " && reveal > delays[i] * .85) {
          if (message[i] !== " ") { context.font = `bold ${fontSize}px ui-monospace, Menlo, Consolas, "Courier New", monospace`; context.fillStyle = foreground; context.fillText(message[i], x, y) }
        } else if (time < 2.6 + delays[i] * .4) {
          context.font = `${fontSize}px ui-monospace, Menlo, Consolas, "Courier New", monospace`
          context.fillStyle = foreground
          context.fillText(String(bits[i]), x, y)
        } else if (time < 3.6 || (time >= 3.8 && time < 4) || (time >= 4 && time < 4 + delays[i] * .7)) {
          context.font = `${fontSize}px ui-monospace, Menlo, Consolas, "Courier New", monospace`
          context.fillStyle = foreground
          context.fillText("0", x, y)
        } else if (time < 3.8) {
          context.font = `${fontSize}px ui-monospace, Menlo, Consolas, "Courier New", monospace`
          context.fillStyle = foreground
          context.fillText("1", x, y)
        }
      }
      if (!inputReady && time >= 4.8) {
        inputReady = true
        setCaretLeft(0)
        setCaretTop(8 + cellHeight / 2)
        setInputVisible(true)
      }
      frame = requestAnimationFrame(draw)
    }

    setup()
    frame = requestAnimationFrame(draw)
    const onResize = () => {
      const nextPortrait = window.matchMedia("(orientation: portrait)").matches
      if (mobileViewport.matches) {
        if (nextPortrait === portrait && Math.abs(window.innerWidth - viewportWidth) < 8) return
      }
      portrait = nextPortrait
      surface.style.width = ""
      surface.style.height = ""
      if (surface.clientWidth === width && surface.clientHeight === height) return
      setup()
    }
    window.addEventListener("resize", onResize)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("resize", onResize)
    }
  }, [open])

  const updateCaret = (input, followCaret = false, resize = true) => {
    const style = getComputedStyle(input)
    const prefix = input.value.slice(0, input.selectionStart)
    const cellWidth = parseFloat(getComputedStyle(input.parentElement.parentElement).getPropertyValue("--terminal-cell-width")) || 1
    const columns = Math.max(1, Math.floor(input.clientWidth / cellWidth))
    const segments = prefix.split("\n")
    let row = 0
    for (const segment of segments.slice(0, -1)) row += Math.max(1, Math.ceil(segment.length / columns))
    const lastSegment = segments.at(-1) || ""
    const usedRows = Math.max(1, Math.ceil(lastSegment.length / columns))
    row += usedRows - 1
    const column = lastSegment.length - (usedRows - 1) * columns
    const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2
    if (resize) {
      input.style.height = "auto"
      const height = Math.min(input.scrollHeight, window.innerHeight * .75)
      input.style.height = `${height}px`
      input.style.overflowY = input.scrollHeight > height ? "auto" : "hidden"
    }
    const rawCaretTop = 8 + row * lineHeight + lineHeight / 2
    if (followCaret && input.scrollHeight > input.clientHeight) input.scrollTop = Math.max(0, rawCaretTop - input.clientHeight + lineHeight / 2)
    setCaretLeft(Math.max(0, column * cellWidth))
    setCaretTop(Math.max(lineHeight / 2, rawCaretTop - input.scrollTop))
  }

  useEffect(() => {
    if (inputVisible && window.matchMedia("(min-width: 701px)").matches) terminalInput.current?.focus({ preventScroll: true })
  }, [inputVisible])

  const startPrivacyReveal = async event => {
    if (event.key !== "Enter" || !event.currentTarget.value.trim()) return
    event.preventDefault()
    const question = event.currentTarget.value.trim()
    const opening = [
      revealLine("Before i answer your question...", 2200),
      revealLine("here's what your browser already shared the moment you opened this site", 3000),
    ]
    terminalPhaseRef.current = "thinking"
    terminalMessageRef.current = opening[0].text
    setSubmittedQuestion(question)
    setIsThinking(true)
    setThinkingStage("thinking...")
    const elaboratingTimer = window.setTimeout(() => setThinkingStage("elaborating..."), thinkingDisplayTime)
    setTerminalQuestion("")
    setInputVisible(false)
    let locationInfo = {}
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 6000)
    const locationPromise = fetch(apiEndpoint("/api/privacy-reveal"), { cache: "no-store", headers: { Accept: "application/json" }, signal: controller.signal })
      .then(response => response.ok ? response.json() : {})
      .catch(() => ({}))
      .finally(() => window.clearTimeout(timeout))
    const [info] = await Promise.all([locationPromise, new Promise(resolve => window.setTimeout(resolve, thinkingDisplayTime + elaboratingDisplayTime))])
    window.clearTimeout(elaboratingTimer)
    locationInfo = info || {}
    setIsThinking(false)
    terminalMessageRef.current = opening[0].text
    terminalMessageStartedAtRef.current = performance.now()
    terminalPhaseRef.current = "reveal"
    setRevealIndex(0)
    setRevealAnnouncement(opening[0].text)
    setRevealMessages([...opening, ...getPrivacyRevealMessages(locationInfo)])
  }

  return (
    <>
      {open && <div className="terminal-overlay" role="dialog" aria-modal="true" aria-labelledby="terminal-title">
        <h2 id="terminal-title" className="sr-only">Ask Anything....</h2>
        <canvas className="terminal-canvas" ref={canvas} aria-hidden="true" />
        <div aria-live="polite" aria-atomic="true" style={{ position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", border: 0 }}>{revealAnnouncement}</div>
        {isThinking && <div className="terminal-thinking" role="status" aria-live="polite">
          <div className="terminal-thinking-question">{submittedQuestion}</div>
          <div className="terminal-thinking-row"><span className="terminal-thinking-dots" aria-hidden="true"><i /><i /><i /><i /></span><span key={thinkingStage} className="terminal-thinking-stage">{thinkingStage}</span></div>
        </div>}
        {inputVisible && <div className="terminal-input-wrap">
          <span className="terminal-caret" aria-hidden="true" style={{ left: `${caretLeft}px`, top: `${caretTop}px` }}>|</span>
          <textarea ref={terminalInput} className="terminal-input" aria-label="Type an inquiry and press Enter for the privacy reveal" autoComplete="off" spellCheck={false} rows={1} value={terminalQuestion} onChange={event => { if (event.target.value.length > terminalQuestion.length) playTypingSound(); setTerminalQuestion(event.target.value); updateCaret(event.currentTarget, true) }} onKeyUp={event => updateCaret(event.currentTarget)} onClick={event => updateCaret(event.currentTarget)} onScroll={event => updateCaret(event.currentTarget, false, false)} onKeyDown={event => { if (event.key !== "Enter" || event.shiftKey) return; if (!event.currentTarget.value.trim()) { event.preventDefault(); return } startPrivacyReveal(event) }} />
        </div>}
        <button type="button" className="terminal-close" aria-label="Close terminal overlay" autoFocus onClick={() => onClose()}>×</button>
      </div>}
    </>
  )
}
