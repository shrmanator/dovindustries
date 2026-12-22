"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { whenNear } from "../utils/frame-pack";
import { followScene, MOVES, portion } from "../utils/scroll-scene";

const LAST = 111;

// The story is invented. It shows where MindLab is headed, not a recorded run.
const MIND = [
  { from: 0, says: false, text: "Something moved over there." },
  { from: .13, says: false, text: "Wait. Too loud. That was on purpose." },
  { from: .32, says: false, text: "So where are you really?" },
  { from: .55, says: false, text: "There. Behind the couch." },
  { from: .82, says: true, text: "“You can come out now.”" },
];

export function MindlabFilm() {
  const film = useRef<HTMLCanvasElement>(null);
  const [moment, setMoment] = useState(MIND[0]);

  useEffect(() => {
    const canvas = film.current;
    if (!canvas || !matchMedia(MOVES).matches) return;
    const stop = new AbortController();
    whenNear(canvas, "mindlab-room", stop.signal, (paint) => {
      followScene(canvas, { from: .4, to: 1.75, fastest: .5, signal: stop.signal, show: (progress) => {
        paint(Math.round(portion(progress, .2, .9) * LAST));
        setMoment(MIND.findLast(({ from }) => progress >= from) ?? MIND[0]);
      } });
    });
    return () => stop.abort();
  }, []);

  return <div className="scene-picture mindlab-film">
    <Image src="/images/mindlab-room.webp" width={1000} height={1000} sizes="(max-aspect-ratio: 1/1) 100vw, 60vw"
      alt="A dark living room seen from above. A guard points his flashlight at a noise, decides it was a trick, turns around, finds someone in red hiding behind the couch and tells them to come out." />
    <canvas ref={film} width={1000} height={1000} aria-hidden="true" />
    <p className="mindlab-mind" aria-hidden="true" data-says={moment.says || undefined}>
      <small>{moment.says ? "The guard says" : "The guard is thinking"}</small>
      <span key={moment.text}>
        {moment.text.split(" ").map((word, index) => <i key={index} style={{ animationDelay: `${index * 110}ms` }}>{word} </i>)}
      </span>
    </p>
  </div>;
}
