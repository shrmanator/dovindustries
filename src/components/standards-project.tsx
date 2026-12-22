import { ExternalLink } from "./external-link";
import { StandardsBear } from "./standards-bear";

export function StandardsProject() {
  return <div className="container">
    <article id="standards" className="standards-project" aria-labelledby="standards-title">
      <StandardsBear />
      <div className="standards-copy">
        <h1 id="standards-title">Standards</h1>
        <p>The coding rules we make our AI agents follow.</p>
        <ExternalLink href="https://github.com/shrmanator/dovindustries-standards">View on GitHub</ExternalLink>
      </div>
    </article>
  </div>;
}
