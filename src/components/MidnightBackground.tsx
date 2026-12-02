"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { greetingMask } from "@/lib/midnight-ascii";

const tones = " .,:;ir+=xX%#@";
const greetingGlyphs = "####%%XX++";
const photoPath = "/images/midnight-mountains.webp";
const trailLifetime = 620;

export default function MidnightBackground() {
  const showGreeting = usePathname() === "/home";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const greetingRef = useRef<HTMLCanvasElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const greetingCanvas = greetingRef.current;
    const trailCanvas = trailRef.current;
    const stage = canvas?.parentElement;
    const art = canvas?.getContext("2d");
    const lettering = greetingCanvas?.getContext("2d");
    const light = trailCanvas?.getContext("2d");
    const sample = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!canvas || !trailCanvas || !stage || !art || !light || !sample) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const photo = new Image();
    const trail: { x: number; y: number; time: number }[] = [];
    let renderFrame = 0;
    let trailFrame = 0;
    let disposed = false;
    let width = 0;
    let height = 0;
    let greetingBounds: DOMRect | null = null;

    function clearTrail() {
      cancelAnimationFrame(trailFrame);
      trailFrame = 0;
      trail.length = 0;
      light?.clearRect(0, 0, width, height);
    }

    function leave() {
      greetingCanvas?.removeAttribute("data-hovered");
      clearTrail();
    }

    function drawTrail(time: number) {
      trailFrame = 0;
      if (!light || !canvas) return;
      light.clearRect(0, 0, width, height);
      while (trail[0] && time - trail[0].time >= trailLifetime) trail.shift();
      const tip = trail.at(-1);
      if (!tip) return;

      for (const point of trail) {
        const life = Math.min(1, 1 - (time - point.time) / trailLifetime);
        const radius = 26 + 57 * life;
        const glow = light.createRadialGradient(point.x, point.y, 0, point.x, point.y, radius);
        glow.addColorStop(0, `rgb(185 252 255 / ${life * .95})`);
        glow.addColorStop(.45, `rgb(112 166 255 / ${life * .52})`);
        glow.addColorStop(1, "rgb(121 168 255 / 0)");
        light.fillStyle = glow;
        light.fillRect(point.x - radius, point.y - radius, 2 * radius, 2 * radius);
      }

      // Light the existing glyphs without changing which symbols occupy each cell.
      light.save();
      light.globalCompositeOperation = "destination-in";
      light.drawImage(canvas, 0, 0, width, height);
      const remaining = Math.min(1, 1 - (time - tip.time) / trailLifetime);
      const halo = light.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 110);
      halo.addColorStop(0, `rgb(56 138 255 / ${remaining * .24})`);
      halo.addColorStop(1, "rgb(56 138 255 / 0)");
      light.globalCompositeOperation = "destination-over";
      light.fillStyle = halo;
      light.fillRect(tip.x - 110, tip.y - 110, 220, 220);
      light.restore();
      trailFrame = requestAnimationFrame(drawTrail);
    }

    function move(event: PointerEvent) {
      if (!stage || !canvas?.hasAttribute("data-ready") || event.pointerType !== "mouse" || document.hidden) return;
      const bounds = stage.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      if (greetingBounds) {
        greetingCanvas?.toggleAttribute("data-hovered",
          x >= greetingBounds.left && x < greetingBounds.right &&
          y >= greetingBounds.top && y < greetingBounds.bottom);
      }
      if (motion.matches) return;
      const time = performance.now();
      const last = trail.at(-1);
      if (last && Math.hypot(x - last.x, y - last.y) < 8 && time - last.time < 120) return;
      trail.push({ x, y, time });
      if (trail.length > 16) trail.shift();
      if (!trailFrame) trailFrame = requestAnimationFrame(drawTrail);
    }

    function layout() {
      if (!stage || !canvas || !art || !trailCanvas || !light || !sample) return;
      const bounds = stage.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      clearTrail();
      ({ width, height } = bounds);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const style = getComputedStyle(canvas);
      const cellHeight = parseFloat(style.fontSize) * 1.03;
      canvas.width = trailCanvas.width = Math.round(width * dpr);
      canvas.height = trailCanvas.height = Math.round(height * dpr);
      art.setTransform(dpr, 0, 0, dpr, 0, 0);
      light.setTransform(dpr, 0, 0, dpr, 0, 0);
      const fieldFont = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      art.font = fieldFont;
      art.textBaseline = "middle";
      art.textAlign = "center";
      const cellWidth = art.measureText("0").width;
      const columns = Math.ceil(width / cellWidth);
      const rows = Math.ceil(height / cellHeight);
      const xOffset = (width - columns * cellWidth) / 2;
      const yOffset = (height - rows * cellHeight) / 2;
      const title = lettering
        ? greetingMask(sample, style.fontFamily, columns, rows, cellWidth / cellHeight, width < 600 ? .68 : .58)
        : null;
      const titleX = Math.floor((columns - (title?.width ?? 0)) / 2);
      const titleY = Math.floor((rows - (title?.height ?? 0)) / 2);

      if (title && greetingCanvas && lettering) {
        greetingBounds = new DOMRect(
          xOffset + titleX * cellWidth,
          yOffset + titleY * cellHeight,
          title.width * cellWidth,
          title.height * cellHeight,
        );
        const { x, y, width: titleWidth, height: titleHeight } = greetingBounds;
        greetingCanvas.style.left = `${x}px`;
        greetingCanvas.style.top = `${y}px`;
        greetingCanvas.style.width = `${titleWidth}px`;
        greetingCanvas.style.height = `${titleHeight}px`;
        greetingCanvas.width = Math.round(titleWidth * dpr);
        greetingCanvas.height = Math.round(titleHeight * dpr);
        lettering.setTransform(greetingCanvas.width / titleWidth, 0, 0, greetingCanvas.height / titleHeight, 0, 0);
        lettering.font = `700 ${style.fontSize} ${style.fontFamily}`;
        lettering.textBaseline = "middle";
        lettering.textAlign = "center";
        lettering.fillStyle = "#fff";
      }

      sample.canvas.width = columns;
      sample.canvas.height = rows;
      if (photo.naturalWidth && photo.naturalHeight) {
        const scale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
        const cropWidth = width / scale;
        const cropHeight = height / scale;
        sample.drawImage(
          photo,
          (photo.naturalWidth - cropWidth) / 2, (photo.naturalHeight - cropHeight) / 2,
          cropWidth, cropHeight, 0, 0, columns, rows,
        );
      }
      const { data } = sample.getImageData(0, 0, columns, rows);

      for (let row = 0; row < rows; row++) {
        const y = yOffset + (row + .5) * cellHeight;
        for (let column = 0; column < columns; column++) {
          const x = xOffset + (column + .5) * cellWidth;
          const titleColumn = column - titleX;
          const titleRow = row - titleY;
          if (lettering && title && titleColumn >= 0 && titleColumn < title.width && titleRow >= 0 && titleRow < title.height
            && title.pixels[(titleRow * title.width + titleColumn) * 4 + 3] >= 85) {
            const seed = ((column * 67) ^ (row * 43)) >>> 0;
            lettering.fillText(
              greetingGlyphs[seed % greetingGlyphs.length],
              (titleColumn + .5) * cellWidth, (titleRow + .5) * cellHeight, cellWidth,
            );
            continue;
          }

          const index = (row * columns + column) * 4;
          const red = data[index];
          const green = data[index + 1];
          const blue = data[index + 2];
          const value = (red * .2126 + green * .7152 + blue * .0722) / 255;
          const jitter = ((column * 23 + row * 37 + column * row * 3) % 13) / 13;
          const tone = Math.min(tones.length - 1, Math.floor(value ** .96 * tones.length + jitter));
          if (tone === 0) continue;

          art.fillStyle = `rgb(${red * .68 + 18} ${green * .58 + 15} ${blue * .65 + 28})`;
          art.fillText(tones[tone], x, y, cellWidth);
        }
      }
      canvas.setAttribute("data-ready", "");
    }

    function schedule() {
      if (disposed) return;
      cancelAnimationFrame(renderFrame);
      renderFrame = requestAnimationFrame(layout);
    }

    photo.addEventListener("load", schedule);
    photo.src = photoPath;
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    void document.fonts.ready.then(schedule);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", leave);
    motion.addEventListener("change", clearTrail);

    return () => {
      disposed = true;
      observer.disconnect();
      photo.removeEventListener("load", schedule);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", leave);
      motion.removeEventListener("change", clearTrail);
      cancelAnimationFrame(renderFrame);
      leave();
    };
  }, [showGreeting]);

  return (
    <div className="midnight-backdrop" data-interior={!showGreeting || undefined} aria-hidden="true">
      <canvas ref={canvasRef} className="midnight-field" />
      {showGreeting && <canvas ref={greetingRef} className="midnight-greeting" />}
      <canvas ref={trailRef} className="midnight-trail" />
    </div>
  );
}
