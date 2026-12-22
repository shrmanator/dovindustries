"use client";

import { Frank_Ruhl_Libre } from "next/font/google";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { whenNear } from "../utils/frame-pack";
import { followScene, MOVES } from "../utils/scroll-scene";

const hebrew = Frank_Ruhl_Libre({ weight: "400", subsets: ["hebrew"], display: "swap", preload: false });

const LAST = 149;

// The oldest line in stealth games, said by a soldier who does not mean it. The body moves before
// the thought comes. The story is invented: it shows where MindLab is headed, not a recorded run.
// Numbers are frames of the film.
const NOISE = 27;
const MIND = [
  { from: 0, says: false, text: "", means: "" },
  { from: 37, says: false, text: "מה זה היה?", means: "What was that?" },
  { from: 53, says: false, text: "", means: "" },
  { from: 60, says: true, text: "זה בטח הרוח.", means: "Must have been the wind." },
  { from: 82, says: false, text: "", means: "" },
  { from: 100, says: false, text: "מאחורי הספה. נחכה דקה.", means: "Behind the couch. Give it a minute." },
  { from: 131, says: false, text: "", means: "" },
];

export function MindlabFilm() {
  const film = useRef<HTMLCanvasElement>(null);
  const [moment, setMoment] = useState(MIND[1]); // goes with the still picture
  const [noise, setNoise] = useState(false);

  useEffect(() => {
    const canvas = film.current;
    if (!canvas || !matchMedia(MOVES).matches) return;
    const stop = new AbortController();
    whenNear(canvas, "mindlab-wind", stop.signal, (paint) => {
      followScene(canvas, { from: .4, to: 2.7, fastest: .4, signal: stop.signal, show: (progress) => {
        const frame = Math.round(progress * LAST);
        paint(frame);
        setMoment(MIND.findLast(({ from }) => frame >= from) ?? MIND[0]);
        setNoise(frame >= NOISE && frame < NOISE + 14);
      } });
    });
    return () => stop.abort();
  }, []);

  return <div className="wide-film">
    <div className="scene-picture"><div className="wide-room mindlab-room">
      <Image src="/images/mindlab-wind.webp" width={1600} height={900} sizes="(max-aspect-ratio: 1/1) 178vw, 100vw"
        alt="A dark living room. Someone in a black mask hides behind the couch and knocks over a mug. An Israeli soldier spins toward the sound, says in Hebrew that it must have been the wind and walks out. When the one hiding looks over the couch, two green night vision lenses are watching from the dark doorway." />
      <canvas ref={film} width={1600} height={900} aria-hidden="true" />
      {noise && <span className="mindlab-noise" aria-hidden="true">clink</span>}
      {moment.text && <p className="mindlab-mind" aria-hidden="true" data-says={moment.says || undefined}>
        <small>{moment.says ? "The soldier says" : "The soldier is thinking"}</small>
        <span key={moment.text} className={hebrew.className} lang="he" dir="rtl">
          {moment.text.split(" ").map((word, index) => <i key={index} style={{ animationDelay: `${index * 110}ms` }}>{word} </i>)}
        </span>
        <em>{moment.means}</em>
      </p>}
    </div></div>
  </div>;
}
