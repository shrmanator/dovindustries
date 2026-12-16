import Link from "next/link";
import { BearSequence } from "./bear-sequence";

export function VibeDrawHero({ researchHref = "/vibe-draw" }: { researchHref?: string }) {
  return <section id="vibe-draw" className="vibe-hero" aria-labelledby="hero-title">
    <div className="container vibe-spread">
      <div className="vibe-hero-intro">
        <h1 id="hero-title">Vibe Draw</h1>
        <p>Can AI draw better if it steps back and revises one part at a time?</p>
      </div>
      <BearSequence>
        <Link href={researchHref}>Read the study</Link>
      </BearSequence>
    </div>
  </section>;
}
