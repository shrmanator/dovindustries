import { ExternalLink } from "./external-link";
import { StandardsBear } from "./standards-bear";
import { SetupCommand } from "./setup-command";

export function StandardsProject() {
  return <div className="container">
    <h1 className="studio-intro">
      <strong>We build software</strong>{" "}
      and study how machines draw, move and make decisions.
    </h1>
    <article id="standards" className="standards-project" aria-labelledby="standards-title">
      <StandardsBear />
      <div className="standards-copy">
        <h2 id="standards-title">Standards</h2>
        <p>Give AI coding agents shared rules and check their work before every push.</p>
        <SetupCommand />
        <div className="standards-links">
          <ExternalLink href="https://github.com/shrmanator/dovindustries-standards">GitHub</ExternalLink>
          <ExternalLink href="https://www.npmjs.com/package/@dovindustries/standards">npm</ExternalLink>
        </div>
      </div>
    </article>
  </div>;
}
