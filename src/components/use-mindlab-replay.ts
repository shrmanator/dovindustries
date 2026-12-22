"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MINDLAB_REPLAY_DURATION, stageStart, type ReplayStage } from "../utils/mindlab-replay";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
function subscribeToMotion(notify: () => void) {
  const query = matchMedia(reducedMotionQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

export function useMindlabReplay() {
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeToMotion, () => matchMedia(reducedMotionQuery).matches, () => false);
  const position = useRef(0);

  useEffect(() => {
    const visibility = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let previous = performance.now();
    let request: number;
    const tick = (now: number) => {
      position.current = Math.min(MINDLAB_REPLAY_DURATION, position.current + now - previous);
      previous = now;
      setElapsed(position.current);
      if (position.current === MINDLAB_REPLAY_DURATION) setPlaying(false);
      else request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [playing]);

  const toggle = () => {
    if (position.current >= MINDLAB_REPLAY_DURATION) { position.current = 0; setElapsed(0); }
    setPlaying(!playing);
  };
  const select = (stage: ReplayStage) => {
    position.current = stageStart[stage]; setElapsed(position.current); setPlaying(false);
  };
  const pause = () => setPlaying(false);
  return { elapsed, playing, reducedMotion, toggle, select, pause, complete: elapsed >= MINDLAB_REPLAY_DURATION };
}
