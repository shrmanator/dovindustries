import Image from "next/image";
import { transportResearchDescription, vrResearchDescription } from "../content/research";

export function ResearchExplorations() {
  return <>
    <details className="study-row" id="vr">
      <summary>VR locomotion</summary>
      <div className="study-content">
      <figure className="studio-movement-art">
        <Image src="/images/art-vr-stepping.webp"
          alt="Painted study of a person wearing a headset and stepping in place"
          width={1200} height={800} sizes="(max-width: 700px) 90vw, (max-width: 1378px) 44vw, 596px" />
      </figure>
      <p>{vrResearchDescription}</p>
    </div>
    </details>
    <details className="study-row" id="transport">
      <summary>Compact electric transport</summary>
      <div className="study-content">
      <figure className="studio-transport-art">
        <Image src="/images/art-transport-streamlined.webp"
          alt="Painted folded scooter concept with a slim silver body, covered wheel hubs and one red steering column nested against the platform"
          width={1536} height={1024} sizes="(max-width: 700px) 90vw, (max-width: 1378px) 44vw, 596px" />
      </figure>
      <div className="studio-exploration-copy">
        <p className="studio-transport-caption">How small can an electric vehicle fold?</p>
        <p>{transportResearchDescription}</p>
      </div>
    </div>
    </details>
  </>;
}
