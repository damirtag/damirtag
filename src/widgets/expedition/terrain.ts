// Trace elevation intervals through a smooth height field, once per resize.
export function contours(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { clientWidth: w, clientHeight: h } = canvas;
  const dpr = Math.min(devicePixelRatio, 1.5);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  ctx.strokeStyle = getComputedStyle(canvas).color;
  ctx.lineWidth = .8;
  const step = 6;
  const { sin, cos } = Math;
  const height = (x: number, y: number) =>
    5 * sin(x / 171 + y / 257) + 4 * cos(y / 129 - x / 157)
    + 1.8 * sin(x / 85 + sin(y / 87)) + 1.1 * cos(y / 54 + cos(x / 64))
    + .42 * sin(x / 28 - y / 36) + .16 * cos(y / 18 + sin(x / 19));
  let prev = Array.from({ length: Math.ceil(w / step) + 1 }, (_, i) => height(i * step, 0));
  ctx.beginPath();
  for (let y = 0; y < h; y += step) {
    const next = prev.map((_, i) => height(i * step, y + step));
    for (let i = 1; i < prev.length; i++) {
      const x = (i - 1) * step;
      const a = prev[i - 1], b = prev[i], c = next[i], d = next[i - 1];
      const max = Math.max(a, b, c, d);
      for (let level = Math.floor(Math.min(a, b, c, d)) + 1; level <= max; level++) {
        let start = true;
        const vertex = (dx: number, dy: number) => {
          if (start) ctx.moveTo(x + dx * step, y + dy * step);
          else ctx.lineTo(x + dx * step, y + dy * step);
          start = !start;
        };
        if ((a < level) !== (b < level)) vertex((level - a) / (b - a), 0);
        if ((b < level) !== (c < level)) vertex(1, (level - b) / (c - b));
        if ((d < level) !== (c < level)) vertex((level - d) / (c - d), 1);
        if ((a < level) !== (d < level)) vertex(0, (level - a) / (d - a));
      }
    }
    prev = next;
  }
  ctx.stroke();
}
