import Link from "next/link"
import Navig from "@/components/Navig"
import EngineeringLab from "@/components/EngineeringLab"
import { pageMetadata } from "@/data/seo"
import "../styles/lab.css"

export const metadata = pageMetadata({ path: "/lab", title: "Engineering Lab | Orland Louise Catala", description: "Try interactive digital logic, signals, number systems, Ohm's law, and LED circuits in Louise Catala's engineering lab." })

export default function LabPage() {
  return <>
    <Navig items={[["Logic gates", "#logic"], ["Signal generator", "#signals"], ["Number converter", "#numbers"], ["Ohm’s law", "#ohms-law"], ["LED circuit", "#led-circuit"]]} brandHref="/" contactHref="/contact" playgroundNav />
    <main className="section playground-page">
      <Link href="/" className="eyebrow stack-view-all">← Back to Portfolio</Link>
      <header id="playground" className="playground-heading">
        <h1>Engineering Lab</h1>
      </header>
      <EngineeringLab />
    </main>
  </>
}
