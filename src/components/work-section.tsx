import { ReleasedProjects } from "./released-projects";
export function WorkSection({ presentation = "standard" }: { presentation?: "standard" | "studio" }) {
  return <section id="work" className="section container work-section" aria-labelledby="released-projects">
    <div className="section-intro">
      <h2 id="released-projects" className="section-title released-projects-title">{presentation === "standard" ? "Released projects." : "Products"}</h2>
    </div>
    <ReleasedProjects presentation={presentation} />
  </section>;
}
