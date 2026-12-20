import Link from "next/link";
import Image from "next/image";
import { MindlabResearch } from "./mindlab-research";
import { ResearchExplorations } from "./research-explorations";
import { LinkIcon } from "./external-link";

export function StudioResearch({ researchHref }: { researchHref: string }) {
  return <section id="research" className="studio-research section container" aria-labelledby="research-title">
    <h2 id="research-title" className="section-title">Research</h2>
    <MindlabResearch />
    <div className="research-plates">
      <Link id="vibe-draw" href={researchHref} className="drawing-plate">
        <div className="hand-proofs">
          <Image src="/images/vibe-hand-start.webp" width={1200} height={1000} unoptimized alt="First hand drawing" />
          <Image src="/images/vibe-hand-revision.webp" width={1200} height={1000} unoptimized alt="Hand after one revision" />
        </div>
        <h3>Vibe Draw</h3>
        <p>How much can a model improve a hand in one revision?</p>
        <span className="study-link">Read the hand study <LinkIcon /></span>
      </Link>
      <ResearchExplorations />
    </div>
  </section>;
}
