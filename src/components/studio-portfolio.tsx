import { StandardsProject } from "./standards-project";
import { DrawingFeature } from "./drawing-feature";
import { SeferFeature } from "./sefer-feature";
import { MindlabFeature } from "./mindlab-feature";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import "../app/art-direction/standards.css";
import "../app/art-direction/studio.css";
import "../app/art-direction/studio-features.css";

export function StudioPortfolio({ homeHref = "/" }: { homeHref?: string }) {
  const researchHref = homeHref === "/" ? "/vibe-draw" : `${homeHref}/vibe-draw`;
  return <div className="studio-site">
    <SiteHeader homeHref={homeHref} markSrc="/images/bear-mark-clean.webp" />
    <main id="main" tabIndex={-1}>
      <StandardsProject />
      <DrawingFeature researchHref={researchHref} />
      <SeferFeature />
      <MindlabFeature />
    </main>
    <SiteFooter homeHref={homeHref} invitation="Get in touch" description="" />
  </div>;
}
