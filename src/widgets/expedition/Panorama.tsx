"use client";

import { useEffect, useRef } from "react";
import { useSite } from "@/shared/Site";

// A fixed pixel grid keeps the ridgelines and the trees at the same scale.
function paint(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const style = getComputedStyle(canvas);
  const bg = style.getPropertyValue("--bg").trim();
  const green = style.getPropertyValue("--accent").trim();
  const { width, height } = canvas;
  let seed = 547;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.clearRect(0, 0, width, height);
  const shades = Array.from({ length: 50 }, (_, i) => {
    const color = (hex: string, n: number) => parseInt(hex.slice(n, n + 2), 16);
    const rgb = [1, 3, 5].map(n => Math.round(color(bg, n) * (1 - i / 100) + color(green, n) * i / 100));
    return 'rgb(' + rgb.join(',') + ')';
  });
  function block(x: number, y: number, w: number, h: number, tone: number) {
    ctx!.fillStyle = shades[tone];
    ctx!.fillRect(x, y, w, h);
  }
  function ridge(points: number[][], tone: number, detail: number) {
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      const slope = (y1 - y0) / (x1 - x0);
      for (let x = x0; x < x1; x++) {
        const noise = Math.sin(x * .27) * 1.7 + Math.sin(x * .73) + rand() * 2;
        const top = Math.round(y0 + slope * (x - x0) + noise);
        block(x, top, 1, height, tone);
        if (!detail) continue;
        const sun = slope < 0;
        const depth = Math.max(0, 56 - top);
        for (let y = top; y < top + depth; y++) {
          const streak = x + y * (sun ? .67 : -.43) + Math.sin(y * .37) * 1.2;
          const light = .32 * Math.sin(streak * .44) + .26 * Math.sin(streak * 1.31)
            + rand() * .36 - (y - top) / depth + (sun ? .4 : -.25);
          if (light > 0) block(x, y, 1, 1, tone + Math.round(detail * (light > .5 ? 1 : .45)));
        }
      }
    }
  }
  ridge([[0,25],[56,50],[112,29],[158,52],[215,27],[267,51],[296,36],[327,48],[392,19],[433,44],[481,25],[556,54],[636,24],[720,42]], 9, 4);
  ridge([[0,40],[47,9],[62,22],[72,19],[148,62],[212,45],[238,49],[268,32],[285,39],[307,25],[360,60],[410,45],[456,57],[498,32],[510,36],[539,17],[553,26],[579,6],[606,27],[620,24],[655,47],[699,18],[720,28]], 14, 21);
  ridge([[0,43],[39,52],[94,32],[132,51],[158,46],[236,71],[274,63],[303,60],[383,76],[461,43],[521,59],[552,43],[573,48],[634,31],[685,48],[720,37]], 10, 8);
  for (let layer = 0; layer < 3; layer++) {
    for (let x = 0; x < width; x++) {
      const edge = (Math.abs(x - width / 2) / (width / 2)) ** 1.6;
      const floor = Math.round(73 + layer * 10 - edge * 32 + Math.sin(x / 34 + layer * 2) * 5 + rand() * 2);
      const tone = [7, 4, 0][layer];
      block(x, floor, 1, height, tone);
      if (rand() < .19 - layer * .056) {
        const size = Math.ceil((4 + layer * 5) * (.4 + rand()) * (.6 + edge));
        block(x, floor - size, 1, size, tone);
        for (let i = 2; i < size - 1; i++) {
          const r = Math.floor((i * .21 + rand()) * (.7 + (i % 4) / 7));
          block(x - r, floor - size + i, 2 * r + 1, 1, tone);
        }
      }
    }
  }
}

export function Panorama() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { prefs } = useSite();
  useEffect(() => {
    const frame = requestAnimationFrame(() => paint(ref.current!));
    return () => cancelAnimationFrame(frame);
  }, [prefs.theme]);
  return <canvas ref={ref} width={720} height={94} className="panorama" aria-hidden />;
}
