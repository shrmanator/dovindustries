import Link from "next/link";
import Image from "next/image";
import { MindlabResearch } from "./mindlab-research";
import { ResearchExplorations } from "./research-explorations";
import { LinkIcon } from "./external-link";

export function StudioResearch({ researchHref }: { researchHref: string }) {
  return <section id="research" className="studio-research section container" aria-labelledby="research-title">
    <h2 id="research-title" className="section-title">Research</h2>
    <div className="research-plates">
      <Link id="vibe-draw" href={researchHref} className="drawing-plate">
        <Image src="/images/art-bear-paw-edit.webp" width={1200} height={600} sizes="(max-width: 700px) 90vw, 30vw"
          alt="A painted blue bear lifting its paw" />
        <h3>Vibe Draw <LinkIcon /></h3>
        <p>Can AI improve a drawing one part at a time?</p>
      </Link>
      <ResearchExplorations />
    </div>
    <MindlabResearch />
  </section>;
}
