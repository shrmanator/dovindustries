import Link from "next/link";
import { BearSequence } from "./bear-sequence";

export function VibeDrawHero({ researchHref = "/vibe-draw" }: { researchHref?: string }) {
  return <section id="vibe-draw" className="vibe-hero container" aria-labelledby="hero-title">
    <div className="vibe-hero-intro">
      <h1 id="hero-title">Vibe Draw</h1>
      <div className="vibe-question">
        <p>Can AI make better drawings by working stroke by stroke and revisiting the parts that need it?</p>
        <Link href={researchHref}>Explore the research</Link>
      </div>
    </div>
    <BearSequence />
  </section>;
}
