import { ExternalLink } from "./external-link";
import { StandardsBear } from "./standards-bear";

export function StandardsProject() {
  return <div className="container">
    <article id="standards" className="standards-project" aria-labelledby="standards-title">
      <StandardsBear />
      <div className="standards-copy">
        <h2 id="standards-title">Standards</h2>
        <p className="standards-summary">Coding rules for AI agents, checked on every push.</p>
        <p className="standards-detail">If a file is too long, code goes unused or a test fails, the push is stopped.</p>
        <ExternalLink href="https://github.com/shrmanator/dovindustries-standards">View on GitHub</ExternalLink>
      </div>
    </article>
  </div>;
}
