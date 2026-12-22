import Image from "next/image";
import { ExternalLink } from "./external-link";

export function SeferFeature() {
  return <section id="work" className="sefer-feature" aria-labelledby="simplysefer-title">
    <div id="simplysefer" className="feature-copy">
      <h2 id="simplysefer-title">Simply Sefer</h2>
      <p>A seforim marketplace that writes your listing from a photo.</p>
      <ExternalLink href="https://simplysefer.com">Visit Simply Sefer</ExternalLink>
    </div>
    <figure className="sefer-listing">
      <Image src="/images/simplysefer-cover.webp" width={900} height={1200} sizes="(max-width: 860px) 92vw, 460px"
        alt="A seller's photo of a sefer with a yellow and brown cover and a torn dust jacket." />
      <figcaption>
        <h3><span lang="he" dir="rtl">חכמה ומוסר</span> Chochmah U&apos;Mussar, Rav Dr. Salomon Breuer</h3>
        <p>Rav Dr. Salomon Breuer&apos;s original approach to parsha (<bdi lang="he">פרשה</bdi>) and sidrah interpretation based on ethical and moral teachings.</p>
        <ul><li>Mussar</li><li>Parsha</li><li>Good condition</li></ul>
      </figcaption>
    </figure>
  </section>;
}
