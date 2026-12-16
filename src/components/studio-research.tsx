import Link from "next/link";
import { MindlabResearch } from "./mindlab-research";
import { ResearchExplorations } from "./research-explorations";

export function StudioResearch({ researchHref }: { researchHref: string }) {
  return <section id="research" className="studio-research section" aria-labelledby="research-title">
    <div className="container">
      <div className="research-index">
        <h2 id="research-title" className="section-title">Research</h2>
        <nav aria-label="Research index">
          <Link href={researchHref}>Vibe Draw</Link>
          <a href="#mindlab">MindLab</a>
          <a href="#vr">VR locomotion</a>
          <a href="#transport">Compact electric transport</a>
        </nav>
      </div>
      <div className="studio-research-collection">
        <MindlabResearch />
        <ResearchExplorations />
      </div>
    </div>
  </section>;
}
