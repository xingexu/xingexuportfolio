"use client";

import { useEffect, useRef, useState } from "react";
import { renderWordmark } from "@/lib/midnight-ascii";

const stillWordmark = renderWordmark();

export default function AsciiWordmark() {
  const display = useRef<HTMLSpanElement>(null);
  const isHot = useRef(false);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    query.addEventListener("change", sync);
    sync();
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const wordmark = display.current;
    if (!wordmark || paused || reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = 0;
    const tick = window.setInterval(() => {
      const now = performance.now();
      const energized = isHot.current;
      if (document.hidden || now - last < (energized ? 52 : 230)) return;
      wordmark.textContent = renderWordmark(++frame, energized);
      last = now;
    }, 35);
    return () => window.clearInterval(tick);
  }, [paused, reducedMotion]);

  return (
    <div className="ascii-identity" data-paused={paused || reducedMotion ? "" : undefined}>
      <h1
        className="ascii-identity__title"
        onPointerEnter={event => { if (event.pointerType !== "touch") isHot.current = true; }}
        onPointerLeave={() => { isHot.current = false; }}
        onPointerMove={event => {
          if (event.pointerType === "touch") return;
          const target = event.currentTarget, bounds = target.getBoundingClientRect();
          target.style.setProperty("--beam-x", `${event.clientX - bounds.left}px`);
          target.style.setProperty("--beam-y", `${event.clientY - bounds.top}px`);
        }}
      >
        <span className="sr-only">ZINGER</span>
        <span className="ascii-identity__glyphs" ref={display} aria-hidden="true">{stillWordmark}</span>
      </h1>
      <button
        className="ascii-identity__motion"
        type="button"
        aria-label={paused ? "Play ASCII animation" : "Pause ASCII animation"}
        title={paused ? "Play ASCII animation" : "Pause ASCII animation"}
        hidden={reducedMotion}
        onClick={() => setPaused(value => !value)}
      >
        <span aria-hidden="true">{paused ? ">" : "||"}</span>
      </button>
    </div>
  );
}
