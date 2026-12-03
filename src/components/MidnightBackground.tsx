"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { usePathname } from "next/navigation";
import { greetingMask } from "@/lib/midnight-ascii";

const tones = " .,:;ir+=xX%#@";
const greetingGlyphs = "####%%XX++";
const photoPath = "/images/midnight-mountains.webp";
const mountainRevealDuration = 900;
const greetingScatterDuration = 360;
const glyphUpdateInterval = 100;
const trailLifetime = 620;

export default function MidnightBackground() {
  preload(photoPath, { as: "image" });
  const showGreeting = usePathname() === "/home";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const greetingRef = useRef<HTMLCanvasElement>(null);
  const underlayRef = useRef<HTMLCanvasElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);
  const didReveal = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const greetingCanvas = greetingRef.current;
    const underlayCanvas = underlayRef.current;
    const trailCanvas = trailRef.current;
    const stage = canvas?.parentElement;
    const art = canvas?.getContext("2d");
    const lettering = greetingCanvas?.getContext("2d");
    const underlay = underlayCanvas?.getContext("2d");
    const light = trailCanvas?.getContext("2d");
    const sample = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!canvas || !trailCanvas || !stage || !art || !light || !sample) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const photo = photoRef.current ?? (photoRef.current = new Image());
    const trail: { x: number; y: number; time: number }[] = [];
    let renderFrame = 0;
    let revealFrame = 0;
    let trailFrame = 0;
    let glyphTimer: number | undefined;
    let updateGlyphs: (() => void) | undefined;
    let disposed = false;
    let width = 0;
    let height = 0;
    let pixelRatio = 0;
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

    function syncGlyphTimer() {
      window.clearInterval(glyphTimer);
      glyphTimer = updateGlyphs && !motion.matches && !document.hidden
        ? window.setInterval(updateGlyphs, glyphUpdateInterval)
        : undefined;
    }

    function handleVisibilityChange() {
      leave();
      syncGlyphTimer();
    }

    function handleMotionChange() {
      clearTrail();
      if (motion.matches) greetingCanvas?.removeAttribute("data-intro-glow");
      syncGlyphTimer();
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

    function layout(startTime: number) {
      if (!photo.complete || !stage || !canvas || !art || !trailCanvas || !light || !sample) return;
      const bounds = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (width === bounds.width && height === bounds.height && pixelRatio === dpr) return;
      cancelAnimationFrame(revealFrame);
      updateGlyphs = undefined;
      syncGlyphTimer();
      clearTrail();
      ({ width, height } = bounds);
      pixelRatio = dpr;
      if (!width || !height) return;
      const animateIntro = !didReveal.current && !motion.matches && photo.naturalWidth > 0;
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
        const layers = [[greetingCanvas, lettering], [underlayCanvas, underlay]] as const;
        for (const [layer, context] of layers) {
          if (!layer || !context) continue;
          layer.style.left = `${x}px`;
          layer.style.top = `${y}px`;
          layer.style.width = `${titleWidth}px`;
          layer.style.height = `${titleHeight}px`;
          layer.width = Math.round(titleWidth * dpr);
          layer.height = Math.round(titleHeight * dpr);
          context.setTransform(layer.width / titleWidth, 0, 0, layer.height / titleHeight, 0, 0);
          context.textBaseline = "middle";
          context.textAlign = "center";
        }
        greetingCanvas.style.opacity = "";
        greetingCanvas.removeAttribute("data-intro-glow");
        lettering.font = `700 ${style.fontSize} ${style.fontFamily}`;
        lettering.fillStyle = "#fff";
        if (underlayCanvas && underlay) {
          underlayCanvas.style.opacity = animateIntro ? "" : "0";
          underlay.font = fieldFont;
        }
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
      const greetingCells: { column: number; row: number }[] = [];
      const mountainCells: { x: number; y: number; tone: number; color: string }[] = [];

      function paintGreeting(column: number, row: number) {
        const seed = (((column + titleX) * 67) ^ ((row + titleY) * 43)) >>> 0;
        lettering?.fillText(greetingGlyphs[seed % greetingGlyphs.length],
          (column + .5) * cellWidth, (row + .5) * cellHeight, cellWidth);
      }

      const paintCell = (cell: number) => {
        const row = Math.floor(cell / columns);
        const column = cell % columns;
        const titleColumn = column - titleX;
        const titleRow = row - titleY;
        let field = art;
        let x = xOffset + (column + .5) * cellWidth;
        let y = yOffset + (row + .5) * cellHeight;
        if (lettering && title && titleColumn >= 0 && titleColumn < title.width && titleRow >= 0 && titleRow < title.height
          && title.pixels[(titleRow * title.width + titleColumn) * 4 + 3] >= 85) {
          if (!animateIntro) {
            paintGreeting(titleColumn, titleRow);
            return;
          }
          // Keep the mountain glyph visible until this cell joins the greeting.
          greetingCells.push({ column: titleColumn, row: titleRow });
          if (!underlay) return;
          field = underlay;
          x = (titleColumn + .5) * cellWidth;
          y = (titleRow + .5) * cellHeight;
        }

        const index = cell * 4;
        const red = data[index];
        const green = data[index + 1];
        const blue = data[index + 2];
        const value = (red * .2126 + green * .7152 + blue * .0722) / 255;
        const jitter = ((column * 23 + row * 37 + column * row * 3) % 13) / 13;
        const tone = Math.min(tones.length - 1, Math.floor(value ** .96 * tones.length + jitter));
        if (tone === 0) return;

        const color = `rgb(${red * .68 + 18} ${green * .58 + 15} ${blue * .65 + 28})`;
        field.fillStyle = color;
        field.fillText(tones[tone], x, y, cellWidth);
        if (field === art) mountainCells.push({ x, y, tone, color });
      };

      function startGlyphUpdates() {
        if (!art || !mountainCells.length) return;
        const changes = Math.min(700, Math.ceil(mountainCells.length * .08));
        updateGlyphs = () => {
          for (let change = 0; change < changes; change++) {
            const { x, y, tone, color } = mountainCells[Math.floor(Math.random() * mountainCells.length)];
            // Swap nearby density levels to keep the mountain's silhouette readable.
            const nextTone = Math.max(1, Math.min(tones.length - 1, tone + Math.floor(Math.random() * 3) - 1));
            art.clearRect(x - cellWidth / 2, y - cellHeight / 2, cellWidth, cellHeight);
            art.fillStyle = color;
            art.fillText(tones[nextTone], x, y, cellWidth);
          }
        };
        syncGlyphTimer();
      }

      const cellCount = rows * columns;
      if (!animateIntro) {
        for (let cell = 0; cell < cellCount; cell++) paintCell(cell);
        startGlyphUpdates();
      } else {
        // Shuffle positions once and paint each cell only when it appears.
        const order = new Uint32Array(cellCount);
        for (let cell = 0; cell < cellCount; cell++) {
          const other = Math.floor(Math.random() * (cell + 1));
          order[cell] = order[other];
          order[other] = cell;
        }

        let painted = 0;
        let greetingStart = 0;
        let greeted = 0;

        function revealGreeting(time: number) {
          if (!greetingCanvas) return;
          const progress = motion.matches ? 1 : Math.min(1, (time - greetingStart) / greetingScatterDuration);
          const count = Math.ceil(greetingCells.length * progress);
          while (greeted < count) {
            const { column, row } = greetingCells[greeted++];
            underlay?.clearRect(column * cellWidth, row * cellHeight, cellWidth, cellHeight);
            paintGreeting(column, row);
          }

          if (progress < 1) {
            greetingCanvas.style.opacity = String(.4 + .6 * progress * progress * (3 - 2 * progress));
            revealFrame = requestAnimationFrame(revealGreeting);
          } else {
            greetingCanvas.style.opacity = "";
            if (underlayCanvas) underlayCanvas.style.opacity = "0";
            if (!motion.matches) greetingCanvas.setAttribute("data-intro-glow", "");
            startGlyphUpdates();
          }
        }

        function reveal(time: number) {
          const progress = motion.matches ? 1 : Math.min(1, (time - startTime) / mountainRevealDuration);
          const count = Math.ceil(cellCount * (1 - .94 * (1 - progress) ** 1.6));
          while (painted < count) paintCell(order[painted++]);
          if (progress < 1) {
            revealFrame = requestAnimationFrame(reveal);
          } else if (greetingCells.length) {
            greetingStart = time;
            revealGreeting(time);
          } else {
            startGlyphUpdates();
          }
        }
        reveal(startTime);
      }
      didReveal.current = true;
      canvas.setAttribute("data-ready", "");
    }

    function schedule() {
      if (disposed) return;
      cancelAnimationFrame(renderFrame);
      renderFrame = requestAnimationFrame(layout);
    }

    photo.addEventListener("load", schedule);
    photo.addEventListener("error", schedule);
    if (!photo.src) photo.src = photoPath;
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motion.addEventListener("change", handleMotionChange);

    return () => {
      disposed = true;
      observer.disconnect();
      photo.removeEventListener("load", schedule);
      photo.removeEventListener("error", schedule);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motion.removeEventListener("change", handleMotionChange);
      cancelAnimationFrame(renderFrame);
      cancelAnimationFrame(revealFrame);
      window.clearInterval(glyphTimer);
      leave();
    };
  }, [showGreeting]);

  return (
    <div className="midnight-backdrop" data-interior={!showGreeting || undefined} aria-hidden="true">
      <canvas ref={canvasRef} className="midnight-field" />
      {showGreeting && <canvas ref={underlayRef} className="midnight-greeting-underlay" />}
      {showGreeting && <canvas ref={greetingRef} className="midnight-greeting" />}
      <canvas ref={trailRef} className="midnight-trail" />
    </div>
  );
}
