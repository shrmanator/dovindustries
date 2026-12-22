import { MindlabFilm } from "./mindlab-film";

export function MindlabFeature() {
  return <section id="mindlab" className="scene mindlab-feature" aria-labelledby="mindlab-title">
    <div className="scene-stage">
      <MindlabFilm />
      <div className="feature-copy">
        <h2 id="mindlab-title">MindLab</h2>
        <p>Game characters you have to outsmart.</p>
      </div>
    </div>
  </section>;
}
