import { BearSequence } from "./bear-sequence";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import "../app/art-direction/bear-sequence.css";
import "../app/art-direction/bear-playback.css";
import "../app/art-direction/vibe-hero.css";
import "../app/art-direction/studio.css";
import "../app/art-direction/plain-page.css";

export function VibeDrawResearch({ homeHref = "/" }: { homeHref?: string }) {
  return <div className="studio-site plain-page drawing-page">
    <SiteHeader homeHref={homeHref} workHref={`${homeHref}#work`} markSrc="/images/bear-mark-clean.webp"
      researchHref={`${homeHref}#research`} />
    <main id="main" tabIndex={-1} className="container">
      <div className="drawing-title">
        <h1>Vibe Draw</h1>
        <p>A drawing engine for AI.</p>
      </div>
      <div className="vibe-hero">
        <BearSequence>
          <p className="feature-caption">Concept illustration.</p>
        </BearSequence>
      </div>
    </main>
    <SiteFooter homeHref={homeHref} />
  </div>;
}
