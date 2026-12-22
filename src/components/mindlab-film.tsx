"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { whenNear } from "../utils/frame-pack";
import { followScene, MOVES } from "../utils/scroll-scene";

const LAST = 149;

// The same noise, three times. Each reaction starts from where the last one left the soldier,
// and the body always moves before the thought comes. The story is invented: it shows where
// MindLab is headed, not a recorded run. Numbers are frames of the film.
const NOISES = [11, 66, 103];
const MIND = [
  { from: 0, says: false, text: "" },
  { from: 27, says: false, text: "What was that?" },
  { from: 46, says: false, text: "Nothing there." },
  { from: 64, says: false, text: "" },
  { from: 76, says: false, text: "Again. Same spot." },
  { from: 101, says: false, text: "" },
  { from: 112, says: false, text: "Nobody’s that clumsy three times." },
  { from: 131, says: true, text: "“You can come out now.”" },
];

export function MindlabFilm() {
  const film = useRef<HTMLCanvasElement>(null);
  const [moment, setMoment] = useState(MIND[1]); // goes with the still picture
  const [noise, setNoise] = useState<number>();

  useEffect(() => {
    const canvas = film.current;
    if (!canvas || !matchMedia(MOVES).matches) return;
    const stop = new AbortController();
    whenNear(canvas, "mindlab-noise", stop.signal, (paint) => {
      followScene(canvas, { from: .4, to: 2.6, fastest: .4, signal: stop.signal, show: (progress) => {
        const frame = Math.round(progress * LAST);
        paint(frame);
        setMoment(MIND.findLast(({ from }) => frame >= from) ?? MIND[0]);
        setNoise(NOISES.find((from) => frame >= from && frame < from + 14));
      } });
    });
    return () => stop.abort();
  }, []);

  return <div className="mindlab-film">
    <div className="scene-picture"><div className="mindlab-room">
      <Image src="/images/mindlab-noise.webp" width={1600} height={900} sizes="(max-aspect-ratio: 1/1) 178vw, 100vw"
        alt="A dark living room seen from above. A soldier with a light on their rifle hears a can land by the wall and spins toward it, crouching. The second time they only look. The third time they turn the other way and find a soldier in red hiding behind the couch." />
      <canvas ref={film} width={1600} height={900} aria-hidden="true" />
      {noise !== undefined && <span key={noise} className="mindlab-noise" aria-hidden="true">clink</span>}
    </div></div>
    {moment.text && <p className="mindlab-mind" aria-hidden="true" data-says={moment.says || undefined}>
      <small>{moment.says ? "The soldier says" : "The soldier is thinking"}</small>
      <span key={moment.text}>
        {moment.text.split(" ").map((word, index) => <i key={index} style={{ animationDelay: `${index * 110}ms` }}>{word} </i>)}
      </span>
    </p>}
  </div>;
}
