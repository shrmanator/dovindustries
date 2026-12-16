"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { BEAR_SEQUENCE_DURATION } from "../utils/bear-sequence";
import { BearStrokeCanvas } from "./bear-stroke-canvas";
import { BearPromptCaption } from "./bear-prompt-caption";
import { BearPlaybackControl } from "./bear-playback-control";
import { DrawingComparison } from "./drawing-comparison";

export function BearSequence({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(100);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const position = useRef(100);
  const presentation = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stopMotion = () => {
      if (reducedMotion.matches) {
        position.current = 100;
        setProgress(100);
        setPlaying(false);
      }
    };
    const stopWhenHidden = () => {
      if (document.hidden) setPlaying(false);
    };
    reducedMotion.addEventListener("change", stopMotion);
    document.addEventListener("visibilitychange", stopWhenHidden);
    return () => {
      reducedMotion.removeEventListener("change", stopMotion);
      document.removeEventListener("visibilitychange", stopWhenHidden);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    let previous = performance.now();
    let request: number;
    const advance = (now: number) => {
      const next = Math.min(100, position.current + (now - previous) / BEAR_SEQUENCE_DURATION * 100);
      previous = now;
      position.current = next;
      setProgress(next);
      if (next === 100) setPlaying(false);
      else request = requestAnimationFrame(advance);
    };
    request = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(request);
  }, [playing]);

  const togglePlayback = () => {
    if (!playing) {
      presentation.current?.scrollIntoView({ block: "nearest" });
    }
    setStarted(true);
    if (progress >= 100) {
      position.current = 0;
      setProgress(0);
    }
    setPlaying(!playing);
  };

  return <>
    <div className="bear-presentation" ref={presentation}>
      {!started ? <DrawingComparison /> : <div className="bear-canvas" role="img"
        aria-label="A bear develops from a charcoal sketch into a blue painting, then lifts its front paw.">
        <BearStrokeCanvas progress={progress} playing={playing} />
      </div>}
      {started && !playing && <button type="button" className="compare-again" onClick={() => {
        position.current = 100;
        setProgress(100);
        setStarted(false);
      }}>Compare</button>}
      {started && progress < 100 && <div className="bear-prompt-dock">
        <BearPromptCaption progress={progress} />
      </div>}
    </div>
    <div className="vibe-actions">
      <BearPlaybackControl playing={playing} complete={started && progress >= 100} onToggle={togglePlayback} />
      {children}
    </div>
  </>;
}
