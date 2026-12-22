import Image from "next/image";
import Link from "next/link";
import { LinkIcon } from "./external-link";

export function DrawingFeature({ researchHref }: { researchHref: string }) {
  return <section id="research" className="drawing-feature" aria-labelledby="vibe-draw-title">
    <Image id="vibe-draw" src="/images/vibe-draw-trapeze.webp" width={2000} height={2000} loading="eager"
      sizes="(max-width: 860px) 100vw, (max-width: 1733px) 60vw, 1040px"
      alt="Ink drawing seen from high above a circus ring. A man hanging by his knees from a trapeze holds a falling woman by one wrist, with rings of tiny spectators around them." />
    <div className="drawing-copy">
      <h2 id="vibe-draw-title">Vibe Draw</h2>
      <p>Our AI drew this from one sentence:</p>
      <blockquote>Looking straight down as a heavy bearded trapeze man catches a falling young woman by one wrist, far above the circus crowd.</blockquote>
      <Link href={researchHref} className="drawing-link">Read an earlier hand study <LinkIcon /></Link>
    </div>
  </section>;
}
