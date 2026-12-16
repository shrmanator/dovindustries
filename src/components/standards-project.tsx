import { ExternalLink } from "./external-link";

export function StandardsProject() {
  return <article id="standards" className="standards-project" aria-labelledby="standards-title">
    <div>
      <h3 id="standards-title">Dovindustries Standards</h3>
      <p>Keep the same coding rules when you switch AI agents. Standards adds project instructions to AGENTS.md and runs checks before you push.</p>
    </div>
    <div className="standards-setup">
      <p>Set up a JavaScript, TypeScript or Python project</p>
      <code>npx @dovindustries/standards setup</code>
      <div className="standards-links">
        <ExternalLink href="https://github.com/shrmanator/dovindustries-standards">View on GitHub</ExternalLink>
        <ExternalLink href="https://www.npmjs.com/package/@dovindustries/standards">View on npm</ExternalLink>
      </div>
    </div>
  </article>;
}
