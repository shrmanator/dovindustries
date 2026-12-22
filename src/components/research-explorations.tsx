import { transportResearchDescription, vrResearchDescription } from "../content/research";

function StepDiagram() {
  return <div className="step-diagram" aria-hidden="true">
    {Array.from({ length: 42 }, (_, index) => {
      const phase = index * Math.PI / 14;
      const height = 6 + 84 * Math.pow(Math.sin(phase), 4);
      return <i key={index} style={{ height: height + "%" }} />;
    })}
  </div>;
}

export function ResearchExplorations() {
  return <>
    <article id="vr">
      <StepDiagram />
      <h3>VR locomotion</h3>
      <p>{vrResearchDescription}<span className="research-status">Early work, no write-up yet</span></p>
    </article>
    <article id="transport">
      <div className="fold-diagram" aria-hidden="true">
        {Array.from({ length: 11 }, (_, index) =>
          <i key={index} style={{ transform: `rotate(${-index * 7.5}deg)` }} />)}
      </div>
      <h3>Compact electric transport</h3>
      <p>{transportResearchDescription}<span className="research-status">Early work, no write-up yet</span></p>
    </article>
  </>;
}
