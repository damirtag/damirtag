import assert from "node:assert/strict";
import { test } from "node:test";
import { initial, simulate } from "./simulation.ts";

function run(state, action) {
  let next = simulate(state, action);
  const hops = [];
  while (next.hops.length) {
    assert.ok(hops.length < 50, "Playback must finish");
    hops.push(next.hops[0]);
    next = simulate(next, "tick");
  }
  return { next, hops };
}

test("a cold cache needs one query, then serves subsequent reads", () => {
  const { hops, next } = run(initial, "load");
  assert.equal(hops.filter(h => h.link === "query" && !h.back).length, 1);
  assert.equal(hops.filter(h => h.message?.includes("HIT")).length, 3);
  assert.equal(next.cache, "warm");
  const bypass = run(simulate(next, "toggle"), "send");
  assert.ok(bypass.hops.some(h => h.link === "query"));
  assert.ok(!bypass.hops.some(h => h.link === "cache"));
  assert.equal(simulate(bypass.next, "toggle").cache, "empty");
});

test("an offline API returns a gateway error until it comes back", () => {
  const { next, hops } = run(initial, "restart");
  assert.deepEqual(hops.map(h => h.link), ["http", "proxy", "http"]);
  assert.match(run(next, "send").next.log.at(-1), /502/);
  const recovered = run(simulate(next, "online"), "send");
  assert.ok(recovered.next.log.some(entry => entry.includes("200 OK")));
  assert.deepEqual(simulate(simulate(next, "send"), "reset"), initial);
});
