"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"

const projectOutcomes = {
  kawing: ["Rice farmers need to coordinate harvest sales with drying, storage, milling, and transportation services.", "A post-harvest platform with harvest listings, buyer bids, loan requests, service tracking, grain-moisture readings, and a community kiosk."],
  healthtrack: ["Rural communities need an approachable way to track health and calorie information.", "A touch-oriented health tracker with guided intake and a Filipino language option."],
  ratheuse: ["PC users need one place to understand CPU, GPU, and RAM utilization.", "A desktop monitor and download website that brings hardware readings into one interface."],
  "e-lingap": ["Solo parents, people with disabilities, and senior citizens need an accessible way to complete welfare transactions.", "A touchscreen kiosk for ID transactions, digital applications, and document submissions, with Firebase persistence and transaction verification."],
  "smart-home-automation": ["Rain and nearby movement can require household tasks to be handled automatically.", "An Arduino circuit that uses sensor readings to control a retractable clothesline and automatic door with servo motors and an audible indicator."],
  "automatic-parking-system": ["Drivers and operators need an automated way to manage vehicle entry and monitor parking spaces.", "An Arduino parking system combining sensor inputs, a servo barrier, LED status indicators, and an LCD."],
  "sine-wave": ["Students need to connect a sine-wave equation with its plotted shape and calculated sample values.", "A visualization of y(t) = 12 sin(2π·7t) alongside manually calculated points and signal parameters."],
  "2-to-1-multiplexer": ["A digital circuit needs to route one of two inputs based on a select signal.", "A logic-gate implementation where S selects I0 or I1 for output Y."],
  "4-to-1-multiplexer": ["A digital circuit needs to route one of four inputs using two select signals.", "A logic-gate implementation where S1 and S0 select an input for the output."],
  "fastest-finger-game": ["A three-player reaction game needs a board layout for its controls and feedback components.", "An editable KiCad PCB layout with player, start, and reset buttons, display, LEDs, buzzer, and Tang Nano 9K footprint."],
  "kawing-palaysense": ["The KAWING platform needs grain-moisture readings from a physical device.", "An ESP32 device that reads a capacitive moisture sensor, classifies readings, and sends them to the platform over Wi-Fi and a REST API."],
  "floor-plan-2d": ["A building layout needs a clear 2D technical drawing.", "An AutoCAD floor plan showing the spatial layout and drawing details."],
  "3d-floor-plan": ["A house design needs both a 3D view and a readable floor-plan presentation.", "Two AutoCAD house models: a realistic two-story design and a shaded plan with roof, entry, carport, driveway, walkway, and planters."],
  "appliances-3d-dwg": ["Everyday furniture and appliances need to be represented as 3D models.", "A collection of AutoCAD models covering a bed, desk of books, lamp, storage desk, and table."],
  careware: ["Non-technical users need PC health findings explained clearly, and cleanup actions need user review and consent.", "A Windows app combining PC diagnostics, guarded temporary-file cleanup, inspection notes, local history, and customer-ready reports."],
  "the-sis-proxmox-monitoring": ["A Proxmox lab needs a local view of node resources, system health, alerts, and activity history.", "A monitoring console that records CPU, RAM, disk, and availability data and presents trends, alerts, notifications, and downloadable reports."],
  "intern-diary": ["Interns often forget their daily tasks, accumulated hours, and internship experiences. Sharing documentation photos also requires repeatedly contacting classmates.", "A full stack platform that helps interns document their OJT progress, track hours, export formatted monthly reports, and download shared photos directly. An interactive 3D Diary Book adds a personal touch."],
}



export default function ProjectGallery({ id, title, headingLevel = 2, items }) {
  const [selected, setSelected] = useState(null)
  const [canScrollBack, setCanScrollBack] = useState(false)
  const [canScrollForward, setCanScrollForward] = useState(false)
  const dialog = useRef(null)
  const trigger = useRef(null)
  const gallery = useRef(null)

  const updateScrollButtons = () => {
    const track = gallery.current
    if (!track) return
    setCanScrollBack(track.scrollLeft > 2)
    setCanScrollForward(track.scrollLeft + track.clientWidth < track.scrollWidth - 2)
  }

  const scrollGallery = direction => {
    const track = gallery.current
    if (!track) return
    const card = track.querySelector(".project-preview")
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    track.scrollBy({ left: direction * ((card?.getBoundingClientRect().width || track.clientWidth) + gap), behavior: "smooth" })
  }

  useEffect(() => {
    const track = gallery.current
    if (!track) return
    updateScrollButtons()
    const observer = new ResizeObserver(updateScrollButtons)
    observer.observe(track)
    return () => observer.disconnect()
  }, [items])

  useEffect(() => {
    if (!selected) return
    const modal = dialog.current
    const previousOverflow = document.body.style.overflow
    modal.showModal()
    document.body.style.overflow = "hidden"
    return () => {
      modal.close()
      document.body.style.overflow = previousOverflow
      trigger.current?.focus({ preventScroll: true })
    }
  }, [selected])

  const Heading = headingLevel === 1 ? "h1" : "h2"

  return (
    <>
    <div className="project-gallery-heading">
      <div><Heading id={id} className="h2">{title}</Heading></div>
      {items.length > 0 && <div className="project-gallery-controls" role="group" aria-label={`${title} gallery controls`}>
        <button type="button" aria-label={`Previous ${title} projects`} disabled={!canScrollBack} onClick={() => scrollGallery(-1)}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg></button>
        <button type="button" aria-label={`Next ${title} projects`} disabled={!canScrollForward} onClick={() => scrollGallery(1)}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg></button>
      </div>}
    </div>
    {!items.length ? <p className="project-empty muted">Projects coming soon.</p> : <div className="project-grid" ref={gallery} onScroll={updateScrollButtons} aria-label={`${title} projects`} tabIndex={0}>
      {items.map(project => (
        <article id={project.slug} key={project.slug} className="card project-preview">
          <div className="project-preview-image">
            <img src={project.img} alt={`${project.name || project.title}: ${project.summary || project.desc}`} loading="lazy" />
          </div>
          <h3>{project.name || project.title.split(" – ")[0]}</h3>
          <p className="project-summary muted">{project.summary || project.desc}</p>
          <Link href={project.liveUrl || `/work/${project.slug}`} className="project-card-link" aria-label={`View project ${project.name || project.title}`}><span className="sr-only">View project</span></Link>
          <div className="project-actions">
            <button type="button" className="ulink" aria-haspopup="dialog" aria-label={`View details for ${project.name || project.title}`} onClick={event => { trigger.current = event.currentTarget; setSelected(project) }}>View details</button>
          </div>
        </article>
      ))}
    </div>}
    {selected && <dialog className="project-dialog" ref={dialog} aria-labelledby={`details-${selected.slug}`} onCancel={() => setSelected(null)} onClose={() => setSelected(null)} onClick={event => { if (event.target === event.currentTarget) setSelected(null) }}>
      <div className="project-dialog-content">
        <div className="project-dialog-top"><p className="eyebrow muted">{selected.kind}</p><button type="button" className="project-dialog-close" aria-label="Close project details" onClick={() => setSelected(null)}>✕</button></div>
        <img className="project-dialog-image" src={selected.img} alt={`${selected.name || selected.title}: ${selected.summary || selected.desc}`} />
        <Link href={selected.liveUrl || `/work/${selected.slug}`} className="ulink project-dialog-project-link">View project</Link>
        <div className="project-dialog-details">
        <h2 id={`details-${selected.slug}`}>{selected.title}</h2>
        <h3 className="eyebrow">Problem</h3>
        <p className="muted">{projectOutcomes[selected.slug]?.[0] || selected.summary}</p>
        <h3 className="eyebrow">My role</h3>
        <p className="muted">{selected.role || "I designed and built this project."}</p>
        <h3 className="eyebrow">Tools</h3>
        <div className="tags">{selected.stack.map(item => <span key={item}>{item}</span>)}</div>
        <h3 className="eyebrow">Result</h3>
        <p className="muted">{projectOutcomes[selected.slug]?.[1] || selected.desc}</p>
        </div>
      </div>
    </dialog>}
    </>
  )
}
