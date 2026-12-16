import Link from "next/link";
import Image from "next/image";
import { MindlabResearch } from "./mindlab-research";
import { ResearchExplorations } from "./research-explorations";
import { LinkIcon } from "./external-link";

export function StudioResearch({ researchHref }: { researchHref: string }) {
  return <section id="research" className="studio-research section container" aria-labelledby="research-title">
    <h2 id="research-title" className="section-title">Research</h2>
    <div className="research-plates">
      <Link href={researchHref} className="drawing-plate">
        <Image src="/images/vibe-hand-revision.webp" width={1200} height={1000} unoptimized
          alt="A hand redrawn after critique" />
        <h3>Vibe Draw <LinkIcon /></h3>
        <p>What changed when a model got a second chance to draw a hand?</p>
      </Link>
      <ResearchExplorations />
    </div>
    <MindlabResearch />
  </section>;
}
