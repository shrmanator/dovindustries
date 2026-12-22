import { SceneLights } from "./scene-lights";
import { StandardsProject } from "./standards-project";
import { ContactBear } from "./contact-bear";
import { DrawingFeature } from "./drawing-feature";
import { SeferFeature } from "./sefer-feature";
import { MindlabFeature } from "./mindlab-feature";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import "../app/art-direction/standards.css";
import "../app/art-direction/studio.css";
import "../app/art-direction/scenes.css";
import "../app/art-direction/studio-features.css";

export function StudioPortfolio({ homeHref = "/" }: { homeHref?: string }) {
  return <div className="studio-site">
    <SiteHeader homeHref={homeHref} markSrc="/images/bear-mark-clean.webp" />
    <main id="main" tabIndex={-1}>
      <div className="scene scene-first"><div className="scene-stage"><StandardsProject /></div></div>
      <DrawingFeature />
      <SeferFeature />
      <MindlabFeature />
    </main>
    <div id="contact" className="scene scene-last"><div className="scene-stage">
      <SiteFooter id="get-in-touch" homeHref={homeHref} invitation="Get in touch" description="" picture={<ContactBear />} />
    </div></div>
    <SceneLights />
  </div>;
}
