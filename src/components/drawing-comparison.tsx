"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import sketch from "../../public/images/art-bear-sketch.webp";
import painting from "../../public/images/art-bear-study.webp";

export function DrawingComparison() {
  const [split, setSplit] = useState(43);
  return <div className="comparison" style={{ "--split": split + "%" } as CSSProperties}>
    <Image src={painting} alt="A blue bear in oils" priority unoptimized />
    <div className="proof">
      <Image src={sketch} alt="A blue print of the charcoal sketch" priority unoptimized />
    </div>
    <div className="comparison-rule" aria-hidden="true"><span>‹ ›</span></div>
    <input type="range" aria-label="Compare the sketch with the painting"
      aria-valuetext={`${split}% sketch, ${100 - split}% painting`}
      min="0" max="100" value={split} onChange={event => setSplit(event.currentTarget.valueAsNumber)} />
  </div>;
}
