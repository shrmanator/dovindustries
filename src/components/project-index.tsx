import { transportResearchDescription, vrResearchDescription } from "../content/research";
import { LinkIcon } from "./external-link";
import { MindlabReplay } from "./mindlab-replay";

export function ProjectIndex() {
  return <section className="project-index container" aria-labelledby="project-index-title">
    <h2 id="project-index-title" className="visually-hidden">More projects</h2>
    <article id="mindlab">
      <h3>MindLab</h3>
      <div>
        <p>Watch a game character spot someone across a room and decide what to do next.</p>
        <MindlabReplay />
      </div>
    </article>
    <article id="digidov">
      <h3><a href="https://www.digidov.com/" target="_blank" rel="noopener noreferrer">
        DigiDov<LinkIcon /><span className="visually-hidden"> (opens in a new tab)</span>
      </a></h3>
      <p>Nonprofits can accept ETH and USDC and send donors a receipt automatically.</p>
    </article>
    <article id="vr">
      <h3>VR locomotion</h3>
      <p>{vrResearchDescription} <span>An early idea.</span></p>
    </article>
    <article id="transport">
      <h3>Compact electric transport</h3>
      <p>{transportResearchDescription} <span>An early idea.</span></p>
    </article>
  </section>;
}
