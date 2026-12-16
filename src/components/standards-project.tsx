import { ExternalLink } from "./external-link";

export function StandardsProject() {
  return <article id="standards" className="standards-project" aria-labelledby="standards-title">
    <div>
      <h3 id="standards-title">Dovindustries Standards</h3>
      <p>Shared coding rules and automatic checks for AI agents.</p>
    </div>
    <div className="standards-setup">

      <div className="standards-links">
        <ExternalLink href="https://github.com/shrmanator/dovindustries-standards">GitHub</ExternalLink>
        <ExternalLink href="https://www.npmjs.com/package/@dovindustries/standards">npm</ExternalLink>
      </div>
      <details className="project-detail-panel">
        <summary>Set up Standards</summary>
        <p>Run this in your JavaScript, TypeScript or Python project to add AGENTS.md instructions and pre-push checks.</p>
        <code>npx @dovindustries/standards setup</code>
      </details>
    </div>
  </article>;
}
