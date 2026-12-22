"use client";

import { useEffect, useRef, useState } from "react";
import { mindlabRecordedRun, mindlabSeekerTrack } from "../content/mindlab-discovery-run";
import { sampleRecordedPose, worldToDiagram } from "../utils/mindlab-replay";
import { houseWalls, loopedTime, sightArea } from "../utils/mindlab-sight";

const { person: personPosition, start, end } = mindlabRecordedRun;
const person = worldToDiagram(...personPosition);
// The still frame, and where the loop begins: the person has just come into view.
const OPENING_SECONDS = 3.5;
const wallPath = houseWalls.map(([x1, y1, x2, y2]) => `M${x1} ${y1}L${x2} ${y2}`).join("");

export function MindlabSight() {
  const figure = useRef<HTMLElement>(null);
  const seconds = useRef(OPENING_SECONDS);
  const [time, setTime] = useState(() => loopedTime(OPENING_SECONDS, start, end));
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: .35 });
    if (figure.current) observer.observe(figure.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !inView) return;
    let previous = performance.now();
    let request = requestAnimationFrame(function tick(now) {
      seconds.current += Math.min(.1, Math.max(0, now - previous) / 1000);
      previous = now;
      setTime(loopedTime(seconds.current, start, end));
      request = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(request);
  }, [paused, inView]);

  const pose = sampleRecordedPose(mindlabSeekerTrack, time);
  const seeker = worldToDiagram(pose.x, pose.z);
  const lit = sightArea(seeker, pose.facing).map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

  return <figure ref={figure} className="mindlab-sight">
    <svg viewBox="330 196 520 372" role="img"
      aria-label="A dark house seen from above. A character turns, and the light of its view finds a person in the living room.">
      <defs>
        <radialGradient id="sight-light" gradientUnits="userSpaceOnUse" cx={seeker.x} cy={seeker.y} r="360">
          <stop offset="0" stopColor="#fff3cf" /><stop offset=".45" stopColor="#f4cf83" /><stop offset="1" stopColor="#a86a2c" />
        </radialGradient>
        <clipPath id="sight-area"><polygon points={lit} /></clipPath>
      </defs>
      <g className="sight-furniture"><Furniture /></g>
      <g clipPath="url(#sight-area)">
        <rect x="90" y="64" width="720" height="480" fill="url(#sight-light)" />
        <g className="sight-furniture is-lit"><Furniture /></g>
      </g>
      <path className="sight-walls" d={wallPath} />
      <circle className={`sight-person${pose.visible ? " is-seen" : ""}`} cx={person.x} cy={person.y} r="12" />
      <circle className="sight-seeker" cx={seeker.x} cy={seeker.y} r="10" />
    </svg>
    <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play MindLab animation" : "Pause MindLab animation"}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        <path d={paused ? "M2 0L13 7L2 14Z" : "M1 0H5V14H1ZM9 0H13V14H9Z"} />
      </svg>
    </button>
  </figure>;
}

function Furniture() {
  return <>
    <path d="M426 99H510V131H458V191H426Z" />
    <rect x="538" y="82" width="37" height="63" rx="3" />
    <rect x="644" y="110" width="123" height="137" rx="5" />
    <path d="M462 466Q462 449 476 449H545Q558 449 558 466V500Q558 507 551 507H469Q462 507 462 500Z" />
  </>;
}
