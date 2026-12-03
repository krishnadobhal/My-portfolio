import Navbar from "@/Component/Navbar/page";
import Footer from "@/Component/Footer/page";
import Image from "next/image";
import { ArrowUpRight, Star } from "lucide-react";
import { BeachFinds } from "./beach-finds";
import claudeMemLogo from "./claude-mem-logo.webp";
import portfolioTin from "./portfolio-tin.svg";
import { ContributionGallery } from "./contribution-gallery";
import styles from "./gallery.module.css";
import openMausBotLogo from "./openmausbot-logo.webp";
import pipesHubLogo from "./pipeshub-logo.webp";

export const metadata = { title: "Open Source — Krishna Dobhal" };

const REPO = "https://github.com";

const PROJECTS = {
  "thedotmack/claude-mem": { name: "Claude-Mem", logo: claudeMemLogo },
  "pipeshub-ai/pipeshub-ai": { name: "PipesHub", logo: pipesHubLogo },
  "milind-soni/OpenMausBot": { name: "OpenMausBot", logo: openMausBotLogo },
};

// Ten merged PRs, ordered by user impact and technical depth.
const CONTRIBUTIONS = [
  {
    repo: "milind-soni/OpenMausBot",
    stars: "27k",
    pr: 6656,
    title: "Steer a running Grok turn; end background work that wakes a turn",
    description:
      "Follow-up messages now steer a turn already in flight, and background work that would wake a turn is shut down cleanly.",
    tags: ["TypeScript", "Grok", "Concurrency"],
  },
  {
    repo: "milind-soni/OpenMausBot",
    stars: "27k",
    pr: 5880,
    title: "Devin as a built-in engine over ACP",
    description:
      "Added Devin as a first-class engine speaking the Agent Client Protocol; later extended it with mid-turn steering (#6430).",
    tags: ["TypeScript", "ACP", "Agents"],
  },
  {
    repo: "thedotmack/claude-mem",
    stars: "119k",
    pr: 6180,
    title: "Load recalled memory at session start for Grok Build",
    description:
      "Wired claude-mem's recalled context into Grok Build sessions through a rules file, so memory is present from the first turn.",
    tags: ["TypeScript", "Agents", "Memory"],
  },
  {
    repo: "milind-soni/OpenMausBot",
    stars: "27k",
    pr: 5150,
    title: "Custom decision-model endpoint (System One or OpenAI)",
    description:
      "The decision model can now point at a custom endpoint that speaks System One or the OpenAI protocol.",
    tags: ["TypeScript", "LLM", "API"],
  },
  {
    repo: "milind-soni/OpenMausBot",
    stars: "27k",
    pr: 6247,
    title: "DeepSeek voice: spoken replies and dictation",
    description:
      "DeepSeek reads replies aloud in the Stella or Tide voices and transcribes dictation.",
    tags: ["TypeScript", "Voice", "DeepSeek"],
  },
  {
    repo: "milind-soni/OpenMausBot",
    stars: "27k",
    pr: 5723,
    title: "Stage Antigravity bot skills inside the turn workspace",
    description:
      "Fixed skills being staged outside the turn's workspace so Antigravity bots can actually find them.",
    tags: ["TypeScript", "Antigravity", "Bug fix"],
  },
  {
    repo: "milind-soni/OpenMausBot",
    stars: "27k",
    pr: 6480,
    title: "Image generation with Higgsfield via MCP sign-in",
    description:
      "Let bots make images with Higgsfield, authenticating through its MCP sign-in flow.",
    tags: ["TypeScript", "MCP", "Images"],
  },
  {
    repo: "thedotmack/claude-mem",
    stars: "119k",
    pr: 6286,
    title: "VS Code Copilot setup via MCP installer",
    description:
      "Brought VS Code Copilot into the supported agents with a copilot-vscode MCP installer.",
    tags: ["TypeScript", "MCP", "Copilot"],
  },
  {
    repo: "thedotmack/claude-mem",
    stars: "119k",
    pr: 6284,
    title: "MCP-only install for Hermes Desktop",
    description:
      "Added a setup path for Hermes Desktop that installs claude-mem purely over MCP, with no hooks required.",
    tags: ["TypeScript", "MCP", "Installer"],
  },
  {
    repo: "pipeshub-ai/pipeshub-ai",
    stars: "4k",
    pr: 6198,
    title: "Add Apollo to the MCP server catalog",
    description:
      "Registered Apollo as a connectable server in PipesHub's MCP catalog.",
    tags: ["MCP", "Integrations"],
  },
] as const;

export default function OpenSource() {
  return (
    <div className={styles.page}>
      <Navbar />
      <main className="relative" tabIndex={-1}>
        <div aria-hidden="true" className={styles.waterBackdrop}>
          <div className={styles.water} />
        </div>
        <ContributionGallery decorations={<BeachFinds />} intro={
          <div className={styles.intro}>
            <h1 className={`${styles.label} text-h3`}>Open Source</h1>
            <p className={`${styles.introSummary} text-h2`}>
              Code I&apos;ve shipped into other people&apos;s projects.
            </p>
            <div className={styles.case}>
              <picture>
                <source media="(prefers-reduced-motion: no-preference)" srcSet={`${portfolioTin.src}#slide`} />
                <Image src={portfolioTin} alt="" unoptimized />
              </picture>
            </div>
            <div className={styles.profileNote}>
              <p className="text-small">Ten merged pull requests, picked from 40+.</p>
              <a className={`${styles.profileLink} text-label`} href={`${REPO}/krishnadobhal/`}>
                Full list on GitHub <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        }>
          {CONTRIBUTIONS.map((contribution, index) => (
            <li className={styles.ticket} key={contribution.pr}>
              <div className={styles.ticketSurface}>
                <div className={styles.stub}>
                  <span className={`${styles.number} text-h2`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className={`${styles.project} text-small`}>
                    <Image
                      src={PROJECTS[contribution.repo].logo}
                      className={styles.projectLogo}
                      alt=""
                      unoptimized
                    />
                    <strong className="font-black">{PROJECTS[contribution.repo].name}</strong>
                  </div>
                </div>
                <div className={styles.ticketBody}>
                  <h3 className={`${styles.title} text-h3`}>{contribution.title}</h3>
                  <p className="text-small">{contribution.description}</p>
                  <div className={`${styles.metadata} text-small`}>
                    <a
                      className={`${styles.prLink} text-label`}
                      href={`${REPO}/${contribution.repo}/pull/${contribution.pr}`}
                    >
                      PR #{contribution.pr}
                      <span className="sr-only"> on GitHub</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                    <span className={styles.stars}>
                      <Star size={12} aria-hidden="true" />
                      {contribution.stars}
                      <span className="sr-only"> repository stars</span>
                    </span>
                  </div>
                  <ul className={`${styles.tags} text-small`} aria-label="Technologies" role="list">
                    {contribution.tags.map((tag) => <li key={tag}>{tag}</li>)}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ContributionGallery>
      </main>
      <Footer />
    </div>
  );
}
