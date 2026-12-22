"use client";

import { useEffect, useRef, useState } from "react";

// The story is invented. It shows where MindLab is headed, not a recorded run.
const THOUGHTS = [
  { from: 0, text: "I heard something over there." },
  { from: 2.1, text: "Unless someone wants me to look there." },
  { from: 4.9, text: "Behind the couch." },
  { from: 9.9, text: "I heard something over there." },
];

export function MindlabFilm() {
  const film = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [thought, setThought] = useState(THOUGHTS[0].text);

  useEffect(() => {
    const video = film.current;
    if (!video) return;
    stopped.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      else if (!stopped.current) video.play().catch(() => {});
    }, { threshold: .35 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const video = film.current;
    if (!video) return;
    stopped.current = !video.paused;
    if (stopped.current) video.pause();
    else video.play().catch(() => {});
  };

  const followFilm = () => {
    const time = film.current?.currentTime ?? 0;
    setThought(THOUGHTS.findLast(({ from }) => time >= from)?.text ?? THOUGHTS[0].text);
  };

  return <div className="mindlab-film">
    <video ref={film} src="/videos/mindlab-room.mp4" poster="/images/mindlab-room.webp" width={1000} height={1000}
      muted loop playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onTimeUpdate={followFilm}
      aria-label="A dark living room seen from above. A guard points his flashlight at a noise, suspects it was a trick, turns around and finds someone in red hiding behind the couch." />
    <p className="mindlab-mind" aria-hidden="true">
      <small>The guard is thinking</small>
      <span>{thought}</span>
    </p>
    <button type="button" onClick={toggle} aria-label={playing ? "Pause MindLab animation" : "Play MindLab animation"}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        <path d={playing ? "M1 0H5V14H1ZM9 0H13V14H9Z" : "M2 0L13 7L2 14Z"} />
      </svg>
    </button>
  </div>;
}
