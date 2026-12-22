import Image from "next/image";
import { DrawingReveal } from "./drawing-reveal";

export function DrawingFeature() {
  return <section id="research" className="scene drawing-feature" aria-labelledby="vibe-draw-title">
    <div className="scene-stage">
      <div className="scene-picture">
        <Image id="vibe-draw" src="/images/vibe-draw-trapeze.webp" width={2000} height={2000} loading="eager"
          sizes="(max-aspect-ratio: 1/1) 100vw, (max-width: 1733px) 60vw, 1040px"
          alt="Ink drawing seen from high above a circus ring. A man hanging by his knees from a trapeze holds a falling woman by one wrist, with rings of tiny spectators around them." />
        <DrawingReveal />
      </div>
      <div className="feature-copy">
        <h2 id="vibe-draw-title">Vibe Draw</h2>
        <p>A drawing engine for AI.</p>
      </div>
    </div>
  </section>;
}
