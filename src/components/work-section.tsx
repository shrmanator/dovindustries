import { ReleasedProjects } from "./released-projects";
export function WorkSection() {
  return <section id="work" className="section container work-section" aria-labelledby="released-projects">
    <div className="section-intro">
      <h2 id="released-projects" className="section-title released-projects-title">Released projects.</h2>
    </div>
    <ReleasedProjects />
  </section>;
}
