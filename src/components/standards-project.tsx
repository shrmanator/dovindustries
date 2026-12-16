import { ExternalLink } from "./external-link";

// The terminal mark printed by @dovindustries/standards setup.
const bear = `                  ########
               ##############
              ################
      ##########################
   ###############################
 #################################
################################
############################
############################
###########################
############################
############################
#########     ######## #####
####### ###### ####### #####
#######  #####   ######  ####`;

export function StandardsProject() {
  return <article id="standards" className="standards-project" aria-labelledby="standards-title">
    <pre aria-hidden="true">{bear}</pre>
    <div>
      <h3 id="standards-title">Dovindustries Standards</h3>
      <p>Switch coding agents and keep your project’s rules. Standards pairs written instructions with checks that run before you push.</p>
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
  </article>;
}
