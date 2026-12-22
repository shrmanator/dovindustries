import { MindlabSight } from "./mindlab-sight";

export function MindlabFeature() {
  return <section id="mindlab" className="mindlab-feature" aria-labelledby="mindlab-title">
    <MindlabSight />
    <div className="feature-copy">
      <h2 id="mindlab-title">MindLab</h2>
      <p>Game characters that act on what they can see.</p>
    </div>
  </section>;
}
