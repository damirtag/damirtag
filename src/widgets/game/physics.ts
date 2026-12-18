export const WIDTH = 320;
export const HEIGHT = 188;
export const STEP = 1 / 120;

// Ledge centre, height above camp, width, side with sharp ice.
export const route = [
  [160, 0, 320, 0],
  [114, 34, 62, 0],
  [184, 70, 56, 0],
  [258, 108, 54, 1],
  [188, 146, 64, 0],
  [112, 181, 46, 0],
  [42, 221, 54, -1],
  [108, 262, 44, 0],
  [180, 300, 62, 0],
  [256, 336, 46, 1],
  [182, 377, 40, 0],
  [114, 415, 52, -1],
  [48, 456, 56, 0],
  [120, 498, 42, 1],
  [194, 538, 38, 0],
  [268, 581, 46, 1],
  [198, 622, 82, 0],
] as const;

export const SUMMIT = route.length - 1;
export const CLIPS = SUMMIT / 2;
export const MAX_SCORE = SUMMIT * 200 + CLIPS * 100;
export const iceX = ([x, , width, side]: typeof route[number]) => x + (width / 2 - 6) * side;

export function start() {
  return {
    x: 42, y: 0, vy: 0, face: 1, landed: 0, highest: 0,
    grounded: true, grace: 0, jump: 0, clips: new Set<number>(),
  };
}

export type Climber = ReturnType<typeof start>;

export function advance(p: Climber, direction: number) {
  if (p.landed === SUMMIT) return;
  if (direction) p.face = direction;
  p.x = Math.max(7, Math.min(WIDTH - 7, p.x + direction * 148 * STEP));
  // Forgive a jump just before landing or just after walking off a ledge.
  p.grace = p.grounded ? 0.09 : p.grace - STEP;
  if (p.jump > 0 && p.grace > 0) {
    p.vy = 336;
    p.jump = p.grace = 0;
  }
  p.jump -= STEP;
  const before = p.y;
  p.vy -= 920 * STEP;
  p.y += p.vy * STEP;
  p.grounded = false;
  for (let i = 0; i < route.length; i++) {
    const [x, y, width, ice] = route[i];
    if (i % 2 && Math.abs(p.x - x) <= 10 && Math.abs(p.y - y - 5) < 12) {
      p.clips.add(i);
    }
    // One-way platforms. Only the downward crossing catches the player's feet.
    if (p.vy > 0 || before < y || p.y > y || Math.abs(p.x - x) > width / 2 + 3) continue;
    if (ice && Math.abs(p.x - iceX(route[i])) < 7) return respawn(p);
    p.grounded = true;
    p.y = y;
    p.vy = 0;
    p.landed = i;
    p.highest = Math.max(p.highest, i);
    break;
  }
  if (p.y < route[p.landed][1] - 48) return respawn(p);
}

function respawn(p: Climber) {
  const landed = p.highest - p.highest % 4;
  const [x, y] = route[landed];
  Object.assign(p, { landed, x: landed ? x : 42, y, vy: 0, jump: 0, grounded: true });
  return "slip";
}
