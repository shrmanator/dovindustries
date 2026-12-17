import { ExternalLink } from "./external-link";
import { StandardsBear } from "./standards-bear";

export function StandardsProject() {
  return <div className="container">
    <h1 className="studio-intro">
      <strong>Dovindustries builds software.</strong>{" "}
      We study how machines draw, move and make decisions.
    </h1>
    <article id="standards" className="standards-project" aria-labelledby="standards-title">
      <StandardsBear />
      <div className="standards-copy">
        <h2 id="standards-title">Dovindustries<br />Standards</h2>
        <p>Change coding agents. Keep your rules.</p>
        <p>Give every agent the same project instructions and check the code before each push.</p>
        <div className="standards-links">
          <ExternalLink href="https://github.com/shrmanator/dovindustries-standards">GitHub</ExternalLink>
          <ExternalLink href="https://www.npmjs.com/package/@dovindustries/standards">npm</ExternalLink>
        </div>
        <details className="project-detail-panel">
          <summary>Set up Standards</summary>
          <p>Run this in a JavaScript, TypeScript or Python project.</p>
          <code>npx @dovindustries/standards setup</code>
        </details>
      </div>
    </article>
  </div>;
}
