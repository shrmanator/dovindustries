import { AbcFilm } from "./abc-film";

export function AbcFeature() {
  return <section id="access-benefits-canada" className="scene wide-scene abc-feature" aria-labelledby="abc-title">
    <div className="scene-stage">
      <AbcFilm />
      <div className="feature-copy">
        <h2 id="abc-title">Access Benefits Canada</h2>
        <p>Disability tax credits, without the paperwork.</p>
      </div>
    </div>
  </section>;
}
