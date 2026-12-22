"use client";

import { useEffect, useRef, useState } from "react";

export function MindlabFilm() {
  const film = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);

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

  return <div className="mindlab-film">
    <video ref={film} src="/videos/mindlab-room.mp4" poster="/images/mindlab-room.webp" width={1000} height={1000}
      muted loop playsInline preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      aria-label="A dark living room seen from above. A guard turns around with a flashlight, and the light finds someone in red hiding behind the couch." />
    <button type="button" onClick={toggle} aria-label={playing ? "Pause MindLab animation" : "Play MindLab animation"}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        <path d={playing ? "M1 0H5V14H1ZM9 0H13V14H9Z" : "M2 0L13 7L2 14Z"} />
      </svg>
    </button>
  </div>;
}
