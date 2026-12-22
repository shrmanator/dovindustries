"use client";

import { Frank_Ruhl_Libre } from "next/font/google";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { whenNear } from "../utils/frame-pack";
import { followScene, MOVES } from "../utils/scroll-scene";

const hebrew = Frank_Ruhl_Libre({ weight: "400", subsets: ["hebrew"], display: "swap", preload: false });

// A floodlight catches four soldiers in the open. Each one reacts in his own way, and one of them
// notices the cable. The story is invented: it shows where MindLab is headed, not a recorded run.
// Numbers are frames of the film.
const LAST = 159;
const PRAISE = { from: 116, to: 134 };

export function MindlabFilm() {
  const film = useRef<HTMLCanvasElement>(null);
  const [praised, setPraised] = useState(false);

  useEffect(() => {
    const canvas = film.current;
    if (!canvas || !matchMedia(MOVES).matches) return;
    const stop = new AbortController();
    whenNear(canvas, "mindlab-yard", stop.signal, (paint) => {
      followScene(canvas, { from: .4, to: 3, fastest: .4, signal: stop.signal, show: (progress) => {
        const frame = Math.round(progress * LAST);
        paint(frame);
        setPraised(frame >= PRAISE.from && frame < PRAISE.to);
      } });
    });
    return () => stop.abort();
  }, []);

  return <div className="wide-film">
    <div className="scene-picture"><div className="wide-room mindlab-room">
      <Image src="/images/mindlab-yard.webp" width={1600} height={900} sizes="(max-aspect-ratio: 1/1) 178vw, 100vw"
        alt="A walled yard at night. A floodlight has caught four Israeli soldiers in the open. One dropped flat, one backed against the wall and one aims at the light. The fourth follows its orange cable along the ground to a plug by his boot, pulls it out, and the yard goes dark." />
      <canvas ref={film} width={1600} height={900} aria-hidden="true" />
      {praised && <p className="mindlab-praise" aria-hidden="true">
        <span className={hebrew.className} lang="he" dir="rtl">יפה.</span>
        <em>Nice.</em>
      </p>}
    </div></div>
  </div>;
}
