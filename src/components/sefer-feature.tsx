import Image from "next/image";
import { ExternalLink } from "./external-link";

export function SeferFeature() {
  return <section id="work" className="sefer-feature" aria-labelledby="simplysefer-title">
    <Image src="/images/simplysefer-shelf.webp" width={2000} height={2000}
      sizes="(max-width: 860px) 100vw, (max-width: 1733px) 60vw, 1040px"
      alt="A shelf of old leather-bound seforim with gold lettering, among them Tehillim, Mishlei and Mishnah Berurah. One volume of Shulchan Aruch is pulled forward." />
    <div id="simplysefer" className="feature-copy">
      <h2 id="simplysefer-title">Simply Sefer</h2>
      <p>A seforim marketplace that writes your listing from a photo.</p>
      <ExternalLink href="https://simplysefer.com">Visit Simply Sefer</ExternalLink>
    </div>
  </section>;
}
