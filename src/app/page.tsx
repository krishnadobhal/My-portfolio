import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Navbar from "@/Component/Navbar/page";
import { ExperienceDial } from "@/Component/Home/ExperienceDial";
import { ProjectRing } from "@/Component/Home/ProjectRing";
import { PageLink } from "@/components/page-transition";
import scallop from "./open-source/scallop.webp";
import seaGlass from "./open-source/sea-glass.webp";
import starfish from "./open-source/starfish.webp";
import styles from "./home.module.css";

const NOTES = [
  { figure: "50K", label: "Daily events resolved into B2B profiles", r: "-2.5deg", y: "0px" },
  { figure: "95+", label: "Rollover indices no longer scanned per query", r: "1.8deg", y: "28px" },
  { figure: "40%", label: "Lower cost per verified lead", r: "-1deg", y: "8px" },
  { figure: "75MB", label: "Resident, against 1GB for GUI clients", r: "2.6deg", y: "36px" },
];

const TOOLKIT = [
  ["Languages", "C++, Python, TypeScript"],
  ["Backend", "Node.js, Express, GraphQL, Apollo Server, REST, JWT, OAuth"],
  ["Data", "PostgreSQL, MySQL, MongoDB, Redis, Elasticsearch"],
  ["Infra", "Kafka, BullMQ, Prisma, Sequelize, FFmpeg, LangChain"],
  ["Frontend", "React, Next.js, Tailwind, Apollo Client, TanStack Query"],
  ["Education", "B.Tech Computer Science, Maharshi Dayanand University, 2021–2025"],
];

const ELSEWHERE = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/krishnadobhal/" },
  { label: "GitHub", href: "https://github.com/krishnadobhal/" },
];

export default function Home() {
  return (
    <div className={styles.page}>
      <Navbar />

      <main tabIndex={-1}>
      <section className={styles.hero} aria-labelledby="hero-h" data-ink="dark">
        <Image src={scallop} alt="" className={styles.find} style={{ right: "9%", top: "16%", rotate: "14deg", width: "clamp(56px, 6vw, 96px)" }} />
        <Image src={seaGlass} alt="" className={styles.find} style={{ right: "22%", top: "32%", rotate: "-18deg", width: 54 }} />
        <Image src={starfish} alt="" className={styles.find} style={{ right: "30%", bottom: "26%", rotate: "-8deg", width: 64 }} />
        <div className={styles.heroInner}>
          <div className={styles.lede}>
            <h1 id="hero-h" className="text-hero">
              Backend systems that hold up under load.{" "}
              <span className={styles.soft}>Built and shipped from Gurugram.</span>
            </h1>
            <div className={styles.cta}>
              <a href="#contact" className={`${styles.btn} ${styles.primary}`}>
                Get in touch <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a href="#work" className={`${styles.btn} ${styles.ghost}`}>
                See the work
              </a>
            </div>
          </div>
          <div className={`${styles.meta} text-small`}>
            <span>Software developer intern, Outbox Labs</span>
            <span className={styles.soft}>Backend · Search · Event pipelines</span>
          </div>
        </div>
      </section>

      <ProjectRing />

      <section className={styles.notesBlock} aria-labelledby="notes-h">
        <div className={styles.wrap}>
          <h2 id="notes-h" className="text-section" data-ink="dark">
            Numbers from production. <span className={styles.soft}>Not from a tutorial.</span>
          </h2>
          <ul className={styles.notes}>
            {NOTES.map((n) => (
              <li key={n.figure} className={styles.note} style={{ "--r": n.r, "--y": n.y } as React.CSSProperties}>
                <strong>{n.figure}</strong>
                <span className="text-body">{n.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ExperienceDial />

      <section aria-labelledby="tools-h">
        <div className={`${styles.wrap} ${styles.tools}`} data-ink="dark">
          <h2 id="tools-h" className="text-section">
            The toolkit. <span className={styles.soft}>What the work above runs on.</span>
          </h2>
          <dl className={`${styles.toolRows} text-body`}>
            {TOOLKIT.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      </main>

      <footer id="contact" className={styles.contact} aria-labelledby="contact-h" data-ink="light">
        <div className={styles.wrap}>
          <h2 id="contact-h" className="text-hero">
            Hiring for backend? <span className={styles.soft}>Let&apos;s talk.</span>
          </h2>
          <a className={styles.mail} href="mailto:krishnadobhal234@gmail.com">
            krishnadobhal234@gmail.com
          </a>
          <div className={`${styles.cols} text-body`}>
            <div>
              {ELSEWHERE.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              ))}
            </div>
            <div>
              <PageLink href="/open-source">Open source</PageLink>
              <a href="#work">Experience</a>
            </div>
          </div>
          <div className={`${styles.foot} text-small`}>
            <span>Krishna Dobhal</span>
            <span className={styles.soft}>Gurugram, IN · 2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
