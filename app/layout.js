import { Inter, JetBrains_Mono, Great_Vibes } from "next/font/google"
import InterfaceSounds from "@/components/InterfaceSounds"
import VisitorTracker from "@/components/VisitorTracker"
import "./styles/globals.css"
import "./styles/about.css"
import "./styles/education.css"
import "./styles/experience.css"
import "./styles/certifications.css"
const inter = Inter({ subsets:["latin"], variable:"--inter" })
const mono = JetBrains_Mono({ subsets:["latin"], variable:"--mono" })
const vibes = Great_Vibes({ subsets:["latin"], weight:"400", variable:"--vibes" })
export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://louisecatala.github.io"),
  title: "Orland Louise Catala | Computer Engineer",
  description: "I’m Louise Catala, a Computer Engineer turning ideas into working systems—from web development and IoT to embedded devices, automation, CAD, and hardware.",
  verification: { google: "mz2cLT416HXSFDA4EB3qMNaqKzSpktFJgD59e9YW2Ys" },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Louise Catala",
    title: "Orland Louise Catala | Computer Engineer",
    description: "I’m Louise Catala, a Computer Engineer turning ideas into working systems—from web development and IoT to embedded devices, automation, CAD, and hardware.",
    images: [{ url: "/images/2x2.png", width: 666, height: 692, alt: "Orland Louise Catala" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "Orland Louise Catala | Computer Engineer",
    description: "I’m Louise Catala, a Computer Engineer turning ideas into working systems—from web development and IoT to embedded devices, automation, CAD, and hardware.",
    images: ["/images/2x2.png"]
  },
  icons: {
    icon: [{ url: "/favicon.png", sizes: "1254x1254", type: "image/png" }],
    apple: "/favicon.png"
  }
}
const init = `try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=t==="light"||t==="dark"?t:"system";document.documentElement.dataset.soundEnabled=localStorage.getItem("interface-sounds")==="true"?"true":"false"}catch(e){document.documentElement.dataset.theme="system";document.documentElement.dataset.soundEnabled="false"}`
export default function RootLayout({ children }) {
  return (<html lang="en" suppressHydrationWarning className={`${inter.variable} ${mono.variable} ${vibes.variable}`}><head><script dangerouslySetInnerHTML={{__html:init}} /></head><body>{children}<InterfaceSounds /><VisitorTracker /></body></html>)
}
