import assert from "node:assert/strict";
import test from "node:test";
import { advance, CLIPS, route, start, SUMMIT } from "./physics.ts";

function climb(p, to) {
  for (let i = p.landed + 1; i <= to; i++) {
    p.jump = 0.12;
    for (let frame = 0; frame < 120; frame++) {
      const dx = route[i][0] - p.x;
      advance(p, Math.abs(dx) > 1 ? Math.sign(dx) : 0);
      if (p.grounded) break;
    }
    assert.equal(p.landed, i, `can reach ledge ${i}`);
  }
}

test("the entire route and all carabiners are reachable with regular jumps", () => {
  const p = start();
  climb(p, SUMMIT);
  assert.equal(p.clips.size, CLIPS);
});

test("sharp ice returns the hiker to the last flag without losing gear", () => {
  const p = start();
  climb(p, 6);
  for (let i = 0; i < 20 && p.landed === 6; i++) advance(p, -1);
  assert.equal(p.landed, 4);
  assert.equal(p.clips.size, 3);
  climb(p, SUMMIT);
  assert.equal(p.clips.size, CLIPS);
});
