import { StandardsProject } from "./standards-project";
import { StudioResearch } from "./studio-research";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { WorkSection } from "./work-section";
import "../app/art-direction/standards.css";
import "../app/art-direction/studio.css";
import "../app/art-direction/studio-work.css";
import "../app/art-direction/studio-donation.css";
import "../app/art-direction/studio-research.css";
import "../app/art-direction/studio-mindlab.css";

export function StudioPortfolio({ homeHref = "/" }: { homeHref?: string }) {
  const researchHref = homeHref === "/" ? "/vibe-draw" : `${homeHref}/vibe-draw`;
  return <div className="studio-site">
    <SiteHeader homeHref={homeHref} markSrc="/images/bear-mark-clean.webp" />
    <main id="main" tabIndex={-1}>
      <div className="container">
        <h1 className="studio-statement">Dovindustries is an independent studio. We build software, and research AI drawing, game characters, VR and electric transport.</h1>
      </div>
      <StandardsProject />
      <WorkSection presentation="studio" />
      <StudioResearch researchHref={researchHref} />
    </main>
    <SiteFooter homeHref={homeHref} invitation="Get in touch" description="" />
  </div>;
}
