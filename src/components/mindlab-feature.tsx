import { MindlabFilm } from "./mindlab-film";

export function MindlabFeature() {
  return <section id="mindlab" className="scene wide-scene mindlab-feature" aria-labelledby="mindlab-title">
    <div className="scene-stage">
      <MindlabFilm />
      <div className="feature-copy">
        <h2 id="mindlab-title">MindLab</h2>
        <p>Unscripted game characters.</p>
      </div>
    </div>
  </section>;
}
