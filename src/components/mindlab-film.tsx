"use client";

import { useEffect, useRef, useState } from "react";

// The story is invented. It shows where MindLab is headed, not a recorded run.
const MIND = [
  { from: 0, says: false, text: "Something moved over there." },
  { from: 1.7, says: false, text: "Wait. Too loud. That was on purpose." },
  { from: 3.6, says: false, text: "So where are you really?" },
  { from: 4.8, says: false, text: "There. Behind the couch." },
  { from: 6.7, says: true, text: "“You can come out now.”" },
  { from: 9.9, says: false, text: "Something moved over there." },
];

export function MindlabFilm() {
  const film = useRef<HTMLVideoElement>(null);
  const mind = useRef<HTMLParagraphElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [moment, setMoment] = useState(MIND[0]);

  useEffect(() => {
    const video = film.current;
    if (!video || !mind.current) return;
    stopped.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const leaving = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    }, { threshold: .35 });
    // The story starts once his thoughts are on screen, so the first one is never missed.
    const arriving = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !stopped.current) video.play().catch(() => {});
    }, { threshold: .9 });
    leaving.observe(video);
    arriving.observe(mind.current);
    return () => {
      leaving.disconnect();
      arriving.disconnect();
    };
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
    setMoment(MIND.findLast(({ from }) => time >= from) ?? MIND[0]);
  };

  return <div className="mindlab-film">
    <video ref={film} src="/videos/mindlab-room.mp4" poster="/images/mindlab-room.webp" width={1000} height={1000}
      muted loop playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onTimeUpdate={followFilm}
      aria-label="A dark living room seen from above. A guard points his flashlight at a noise, decides it was a trick, turns around, finds someone in red hiding behind the couch and tells them to come out." />
    <div className="mindlab-mind" aria-hidden="true">
      <p ref={mind} data-says={moment.says || undefined}>
        <small>{moment.says ? "The guard says" : "The guard is thinking"}</small>
        <span key={moment.text}>
          {moment.text.split(" ").map((word, index) => <i key={index} style={{ animationDelay: `${index * 130}ms` }}>{word} </i>)}
        </span>
      </p>
    </div>
    <button type="button" onClick={toggle} aria-label={playing ? "Pause MindLab animation" : "Play MindLab animation"}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        <path d={playing ? "M1 0H5V14H1ZM9 0H13V14H9Z" : "M2 0L13 7L2 14Z"} />
      </svg>
    </button>
  </div>;
}
