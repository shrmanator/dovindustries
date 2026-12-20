import { BearSequence } from "./bear-sequence";
import "../app/art-direction/bear-sequence.css";
import "../app/art-direction/bear-playback.css";
import "../app/art-direction/vibe-hero.css";
import Link from "next/link";
import { HandStudy } from "./hand-study";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import "../app/art-direction/studio.css";
import "../app/art-direction/vibe-draw/research-brief.css";

export function VibeDrawResearch({ homeHref = "/" }: { homeHref?: string }) {
  return <div className="studio-site">
    <SiteHeader homeHref={homeHref} workHref={`${homeHref}#work`} markSrc="/images/bear-mark-clean.webp"
      researchHref={`${homeHref}#research`} />
    <main id="main" tabIndex={-1} className="research-brief container">
      <Link href={`${homeHref}#vibe-draw`} className="research-back">Back to research</Link>
      <header className="research-brief-intro">
        <h1>Vibe Draw</h1>
        <p className="research-thesis">Can a second look make a better drawing?</p>
      </header>
      <div className="research-brief-body">
        <div className="research-brief-text">
          <p>An artist can step back from a painting, notice a problem with a paw and spend the next few minutes on that one detail. Can an AI use its time the same way?</p>
          <p>We’re studying whether a model that builds, inspects and revises the same picture can produce better finished artwork than conventional image generation with a similar computing budget.</p>
        </div>
        <div className="vibe-hero">
          <BearSequence>
            <p className="feature-caption">Concept illustration. Raising the paw also changes the angle of the leg.</p>
          </BearSequence>
        </div>
      </div>
      <HandStudy />
    </main>
    <SiteFooter homeHref={homeHref} invitation="Discuss Vibe Draw."
      description="For questions about the drawing experiments or research collaboration." />
  </div>;
}
