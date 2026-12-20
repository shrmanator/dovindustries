import Image from "next/image";
import { transportResearchDescription, vrResearchDescription } from "../content/research";

export function ResearchExplorations() {
  return <>
    <article id="vr">
      <Image src="/images/art-vr-stepping.webp" alt="A person in a headset stepping in place"
        width={1200} height={800} sizes="(max-width: 900px) 35vw, 19vw" />
      <h3>VR locomotion</h3>
      <p>{vrResearchDescription}</p>
    </article>
    <article id="transport">
      <Image src="/images/art-transport-streamlined.webp" alt="A scooter concept with a red steering column folded against the platform"
        width={1536} height={1024} sizes="(max-width: 900px) 35vw, 19vw" />
      <h3>Compact electric transport</h3>
      <p>{transportResearchDescription}</p>
    </article>
  </>;
}
