import { HIKER_TOP, LEGS_A, LEGS_B } from "./hiker";
import { Climber, HEIGHT, iceX, route, SUMMIT, WIDTH } from "./physics";

const clip = [".WWWW.", "W....W", "W....W", "R....W", "W...W.", ".W..W.", ".WWW.."];
const tent = ["....L.....", "...LLG....", "..LGbGG...", ".LbbbGGG..", "LbbbbbGGGG"];
const tree = ["...T...", "..TTT..", "...T...", ".TTTTT.", "..TTT..", "TTTTTTT", "...T..."];

function painter(ctx: CanvasRenderingContext2D) {
  return (x: number, y: number, width: number, height: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), width, height);
  };
}

// Cache each mountain range once. Only its position changes as we ascend.
function range(peaks: number[][], shade: string, light: string, snow: string) {
  const layer = document.createElement("canvas");
  layer.width = WIDTH;
  layer.height = HEIGHT;
  const paint = painter(layer.getContext("2d")!);
  for (let i = 1; i < peaks.length; i++) {
    const [a, y0] = peaks[i - 1];
    const [b, y1] = peaks[i];
    for (let x = a; x < b; x++) {
      const ridge = y0 + (y1 - y0) * (x - a) / (b - a);
      const crag = Math.sin(x * .55) + 1.5 * Math.sin(x * .2) + Math.sin(x * 2);
      const y = ridge + crag;
      const lit = y1 < y0;
      paint(x, y, 1, HEIGHT, shade);
      if (lit) paint(x, y, 1, Math.round(22 + 2 * crag + x % 8), light);
      const cap = 74 - y + 3 * crag + x % 7;
      if (cap > 0) paint(x, y, 1, Math.ceil(cap * (lit ? .7 : .25)), lit ? snow : light);
    }
  }
  return layer;
}

export function makeScene(canvas: HTMLCanvasElement, reduced: boolean, flakes: boolean) {
  const ctx = canvas.getContext("2d")!;
  const paint = painter(ctx);
  const style = getComputedStyle(canvas);
  const [bg, surface, panel, line, edge, accent, bright, text, red, muted] =
    ["bg", "surface", "panel", "line", "edge", "accent", "bright", "text", "red", "muted"]
      .map(name => style.getPropertyValue("--" + name).trim());
  const colors: Record<string, string> = {
    H: red, S: "#e8b48a", P: muted, B: text, b: edge, G: accent,
    W: text, R: red, L: bright, T: bg,
  };
  function sprite(rows: string[], x: number, y: number, scale = 1) {
    rows.forEach((row, i) => {
      for (let j = 0; j < row.length; j++) {
        const fill = colors[row[j]];
        if (fill) paint(x + j * scale, y + i * scale, scale, scale, fill);
      }
    });
  }

  const back = range([[0, 82], [63, 28], [112, 76], [166, 42], [199, 70], [277, 22], [320, 65]], panel, line, edge);
  const front = range([[0, 77], [23, 56], [104, 120], [143, 91], [185, 125], [251, 59], [320, 118]], surface, panel, line);
  const ridge = document.getElementById("ridge")?.getAttribute("d");
  const silhouette = ridge && new Path2D(ridge);

  return (p: Climber, camera: number, time: number, walking: boolean) => {
    const t = reduced ? 0 : time;
    const depth = reduced ? 0 : camera;
    const base = HEIGHT - 22 + Math.round(camera);
    paint(0, 0, WIDTH, HEIGHT, bg);
    for (let i = 0; i < 76; i++) {
      const x = 2 + (i * 307 + i * i) % (WIDTH - 4);
      const y = (i * 17 + depth * .035) % 109;
      paint(x, y, 1, 1, i % 4 ? line : edge);
      if (i % 13 === 0) {
        paint(x - 1, y, 3, 1, edge);
        paint(x, y - 1, 1, 3, edge);
        paint(x, y, 1, 1, bright);
      }
    }
    for (let i = -6; i <= 6; i++) {
      const w = Math.round(Math.sqrt(40 - i * i));
      paint(36 - w, 24 + i, 2 * w, 1, bright);
      paint(39 - w, 22 + i, 2 * w, 1, bg);
    }
    ctx.drawImage(back, 0, Math.floor(depth * .07));
    ctx.drawImage(front, 0, Math.floor(depth * .13));
    ctx.globalAlpha = .32;
    for (let i = 0; i < 32; i++) {
      paint(((i * 97 + t * 3) % 400) - 80, 102 + i * 19 % 49, 35 + i % 5 * 7, 1 + i % 3, line);
    }
    ctx.globalAlpha = 1;
    if (silhouette) {
      ctx.save();
      ctx.translate(0, 121 + Math.floor(depth * .16));
      ctx.scale(.28, .32);
      ctx.fillStyle = bg;
      ctx.fill(silhouette);
      ctx.restore();
    }
    for (let i = 0; i < 30; i++) sprite(tree, i * 11, 130 + i * 47 % 25 + depth * .19, 1 + i % 2);

    for (const [i, ledge] of route.entries()) {
      const [x, height, width, ice] = ledge;
      const y = base - height;
      if (y < -20 || y > HEIGHT + 30) continue;
      const left = x - width / 2;
      if (!i) {
        paint(0, y, WIDTH, HEIGHT, surface);
        sprite(tent, 273, y - 15, 3);
      }
      for (let j = 0; j < width; j += 2) {
        const h = 5 + (i + j * 13) % 7;
        paint(left + j, y + 2, 2, h, j % 8 ? line : panel);
      }
      paint(left, y, width, 3, accent);
      paint(left, y, width, 1, bright);
      if (ice) {
        for (let n = 0; n < 3; n++) {
          const tip = iceX(ledge) - 5 + n * 4;
          paint(tip, y - 4, 3, 4, red);
          paint(tip + 1, y - 7, 1, 4, red);
        }
      }
      if (i % 2 && !p.clips.has(i)) sprite(clip, x - 3, y - 17 + Math.sin(t * 3 + i));
      if (i && i % 4 === 0) {
        const flagX = x - (i === SUMMIT ? 30 : 22);
        const pole = i === SUMMIT ? 24 : 17;
        paint(flagX, y - pole, 1, pole, text);
        const color = i === SUMMIT ? red : p.highest >= i ? bright : edge;
        for (let j = 0; j < 11; j++) paint(flagX + j + 1, y - pole + Math.sin(t * 3 - j / 3), 1, 7, color);
      }
    }
    if (flakes && !reduced && p.highest >= 8) {
      for (let i = 0; i < 42; i++) {
        paint((i * 73 + 6 * Math.sin(i + t)) % WIDTH, (depth + i * 31 + t * (12 + i % 7)) % HEIGHT, 1, 1, text);
      }
    }
    ctx.save();
    ctx.translate(Math.round(p.x), base - Math.round(p.y));
    ctx.scale(p.face, 1);
    const stride = walking && Math.floor(time * 9) % 2;
    const bob = !walking && p.grounded && Math.cos(t * 2) < -.8;
    sprite(HIKER_TOP, -8, bob ? -15 : -16, 2);
    sprite(stride || !p.grounded ? LEGS_B : LEGS_A, -8, -4, 2);
    paint(4, bob ? -10 : -11, 1, 1, bg);
    ctx.restore();
  };
}
