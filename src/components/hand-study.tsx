import Image from "next/image";

export function HandStudy() {
  return <section id="hand-study" className="hand-study" aria-labelledby="hand-title">
    <h2 id="hand-title">One hand, one revision</h2>
    <p>We asked GPT-5.6-Sol to draw a hand from a photograph. After a critique, it had one chance to redraw the hand on the same canvas. These are the two images from the second trial.</p>
    <div className="hand-pair">
      <figure>
        <Image src="/images/vibe-hand-start.webp" width={1200} height={1000} unoptimized
          alt="First drawing with long narrow gaps between the fingers and a flat palm" />
        <figcaption><strong>First drawing</strong>The gaps between the fingers cut deep into the palm.</figcaption>
      </figure>
      <figure>
        <Image src="/images/vibe-hand-revision.webp" width={1200} height={1000} unoptimized
          alt="Revised drawing with higher finger webs, palm creases and lines crossing the finger edges" />
        <figcaption><strong>After critique</strong>The fingers connect more naturally to the palm. Some joint lines now extend past the outline.</figcaption>
      </figure>
    </div>
    <p>In a blind comparison, a separate model session preferred this revision. In the first trial it preferred the original. Both trials used the same pose. Whether repeated revisions improve a whole scene is still an open question.</p>
  </section>;
}
