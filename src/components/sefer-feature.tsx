import Image from "next/image";
import { LinkIcon } from "./external-link";

export function SeferFeature() {
  return <section id="work" className="sefer-feature" aria-labelledby="simplysefer-title">
    <a id="simplysefer" href="https://simplysefer.com" target="_blank" rel="noopener noreferrer">
      <div className="container sefer-copy">
        <h2 id="simplysefer-title">Simply Sefer<LinkIcon /></h2>
        <p>Identify a sefer from a photo, find a copy or sell one from your shelf.</p>
        <span className="visually-hidden">(opens in a new tab)</span>
      </div>
      <Image src="/images/simplysefer-bereishis.webp" width={2172} height={724} sizes="(max-width: 700px) 200vw, 100vw"
        alt="Painting of a river at night, with deer drinking beneath fig, olive and palm trees" />
    </a>
    <p className="container sefer-caption">Its homepage painting follows the weekly parsha. This one is for Bereishis.</p>
  </section>;
}
