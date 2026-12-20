import Navig from "@/components/Navig"
import Hero from "@/components/Hero"
import Work from "@/components/Work"
import MouseTour from "@/components/MouseTour"
import Skills from "@/components/Skills"
import About from "@/components/About"
import Certifications from "@/components/Certifications"
import Education from "@/components/Education"
import Experience from "@/components/Experience"
import Curves from "@/components/Curves"
import Reveal from "@/components/Reveal"
import { origin } from "@/data/seo"
export default function Home() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: `${origin}/`,
        name: "Louise Catala",
        alternateName: "Orland Louise Catala"
      },
      {
        "@type": "ProfilePage",
        "@id": `${origin}/#profile`,
        url: `${origin}/`,
        name: "Orland Louise Catala | Computer Engineer",
        mainEntity: { "@id": `${origin}/#person` }
      },
      {
        "@type": "Person",
        "@id": `${origin}/#person`,
        name: "Orland Louise Catala",
        givenName: "Orland Louise",
        familyName: "Catala",
        alternateName: "Louise Catala",
        jobTitle: "Computer Engineer",
        description: "Graduating Computer Engineering student and Computer Engineer in the Philippines. Louise Catala (Orland Louise Catala) works on practical projects in web development, embedded systems, IoT, networking, automation, CAD, and hardware engineering.",
        url: `${origin}/`,
        image: `${origin}/images/2x2.png`,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Angeles City",
          addressRegion: "Pampanga",
          addressCountry: "PH"
        },
        sameAs: [
          "https://github.com/LouiseCatala",
          "https://www.linkedin.com/in/catala-louise-941a32443/",
          "https://www.instagram.com/louisecctl/"
        ],
        knowsAbout: ["Computer Engineering", "Web Development", "Embedded Devices", "IoT", "Automation", "CAD", "Circuits and Hardware", "KAWING PH"]
      }
    ]
  }

  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} /><Curves /><Navig /><main><Hero /><Work /><Skills /><About /><Experience /><Certifications /><Education /></main><Reveal /><MouseTour /></>)
}
