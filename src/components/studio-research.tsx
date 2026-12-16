import Link from "next/link";
import { LinkIcon } from "./external-link";
import { MindlabResearch } from "./mindlab-research";
import { ResearchExplorations } from "./research-explorations";

export function StudioResearch({ researchHref }: { researchHref: string }) {
  return <section id="research" className="studio-research section container" aria-labelledby="research-title">
    <h2 id="research-title" className="section-title">Research</h2>
    <div className="study-index">
      <Link href={researchHref}>Vibe Draw<LinkIcon /></Link>
      <details className="study-row" id="mindlab">
        <summary>MindLab</summary>
        <MindlabResearch />
      </details>
      <ResearchExplorations />
    </div>
  </section>;
}
