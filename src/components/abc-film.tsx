"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { whenNear } from "../utils/frame-pack";
import { followScene, MOVES } from "../utils/scroll-scene";

const LAST = 149;

// The years run back and every one has a letter nobody noticed. They come home together, and the next
// one arrives by itself. The story is invented and names no amounts.
// Numbers are the frames where the film moves into another year.
const YEARS = [
  { from: 0, text: "Today" },
  { from: 13, text: "Last year" },
  { from: 22, text: "2 years ago" },
  { from: 31, text: "3 years ago" },
  { from: 40, text: "4 years ago" },
  { from: 49, text: "5 years ago" },
  { from: 58, text: "6 years ago" },
  { from: 76, text: "5 years ago" },
  { from: 80, text: "4 years ago" },
  { from: 84, text: "3 years ago" },
  { from: 87, text: "2 years ago" },
  { from: 91, text: "Last year" },
  { from: 95, text: "Today" },
  { from: 123, text: "Next year" },
];

export function AbcFilm() {
  const film = useRef<HTMLCanvasElement>(null);
  const [year, setYear] = useState(YEARS[6].text); // goes with the still picture

  useEffect(() => {
    const canvas = film.current;
    if (!canvas || !matchMedia(MOVES).matches) return;
    const stop = new AbortController();
    whenNear(canvas, "abc-years", stop.signal, (paint) => {
      followScene(canvas, { from: .4, to: 2.5, fastest: .4, signal: stop.signal, show: (progress) => {
        const frame = Math.round(progress * LAST);
        paint(frame);
        setYear((YEARS.findLast(({ from }) => frame >= from) ?? YEARS[0]).text);
      } });
    });
    return () => stop.abort();
  }, []);

  return <div className="wide-film">
    <div className="scene-picture"><div className="wide-room">
      <Image src="/images/abc-years.webp" width={1600} height={900} sizes="(max-aspect-ratio: 1/1) 178vw, 100vw"
        alt="A parent and child at their kitchen table. The years run backward, the child gets smaller, and in every year a letter with a cheque in it lights up where nobody noticed it. The letters come along to today and land on the table. The next summer, another one flies in through the window by itself." />
      <canvas ref={film} width={1600} height={900} aria-hidden="true" />
      <p className="abc-year" aria-hidden="true">{year}</p>
    </div></div>
  </div>;
}
