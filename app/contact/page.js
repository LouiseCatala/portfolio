import Navig from "@/components/Navig"
import HireMe from "@/components/HireMe"
import Curves from "@/components/Curves"
import Reveal from "@/components/Reveal"
import { pageMetadata } from "@/data/seo"
import styles from "../styles/contact.module.css"

export const metadata = pageMetadata({ path: "/contact", title: "Contact | Orland Louise Catala", description: "Contact Orland Louise Catala, Computer Engineer in the Philippines." })

const homeLinks = [["Work", "/#work"], ["Skills", "/#what-i-can-do"], ["About", "/#about"], ["Experience", "/#experience"], ["Certifications", "/#certifications"], ["Education", "/#education"]]
const nameTrack = Array.from({ length: 8 }, (_, index) => <span key={index}>ORLAND LOUISE CATALA</span>)

export default function ContactPage() {
  return <><Curves /><Navig items={homeLinks} brandHref="/" contactHref="/contact" /><main className={styles.page}><div className={styles.nameBackground} aria-hidden="true"><div className={styles.nameMarquee}><div className="track">{nameTrack}</div></div></div><HireMe /></main><Reveal /></>
}
