import Image from "next/image";
import { ExternalLink } from "./external-link";

export function SeferFeature() {
  return <section id="work" className="sefer-feature" aria-labelledby="simplysefer-title">
    <div id="simplysefer" className="feature-copy">
      <h2 id="simplysefer-title">Simply Sefer</h2>
      <p>A seforim marketplace that writes your listing from a photo.</p>
      <ExternalLink href="https://simplysefer.com">Visit Simply Sefer</ExternalLink>
    </div>
    <Image src="/images/simplysefer-listing.webp" width={1139} height={803} sizes="(max-width: 860px) 92vw, 56vw"
      alt="The Simply Sefer listing form. A photo of a brown sefer has been turned into the title Chochmah U'Mussar by Rav Dr. Salomon Breuer, with a description." />
  </section>;
}
