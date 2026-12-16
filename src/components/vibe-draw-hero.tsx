import Link from "next/link";
import { BearSequence } from "./bear-sequence";

export function VibeDrawHero({ researchHref = "/vibe-draw" }: { researchHref?: string }) {
  return <div className="container">
    <h1 className="studio-intro">
      <strong>Dovindustries builds software.</strong>{" "}
      We study how machines draw, move and make decisions.
    </h1>
    <section id="vibe-draw" className="vibe-hero" aria-labelledby="hero-title">
      <BearSequence>
        <div className="feature-caption">
          <h2 id="hero-title">Vibe Draw</h2>
          <p>Can AI improve a drawing one part at a time?</p>
        </div>
        <Link href={researchHref}>Read the study</Link>
      </BearSequence>
    </section>
  </div>;
}
