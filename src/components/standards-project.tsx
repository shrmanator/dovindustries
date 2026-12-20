import { ExternalLink } from "./external-link";
import { StandardsBear } from "./standards-bear";
import { SetupCommand } from "./setup-command";

export function StandardsProject() {
  return <div className="container">
    <article id="standards" className="standards-project" aria-labelledby="standards-title">
      <StandardsBear />
      <div className="standards-copy">
        <h1 id="standards-title">Standards</h1>
        <p>One set of coding rules for every AI agent. Automatic checks before each push.</p>
        <SetupCommand />
        <div className="standards-links">
          <ExternalLink href="https://github.com/shrmanator/dovindustries-standards">GitHub</ExternalLink>
          <ExternalLink href="https://www.npmjs.com/package/@dovindustries/standards">npm</ExternalLink>
        </div>
      </div>
    </article>
  </div>;
}
