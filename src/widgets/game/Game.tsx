"use client";

import {
  ArrowClockwiseIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, FlagIcon,
  LinkSimpleIcon, MountainsIcon, PauseIcon, TrophyIcon,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/shared/Site";
import { makeScene } from "./draw";
import { advance, CLIPS, HEIGHT, MAX_SCORE, route, start, STEP, SUMMIT, WIDTH } from "./physics";
import "./game.css";

const BEST = "damir.summit.best";

function readBest() {
  try {
    const score = Number(localStorage.getItem(BEST));
    if (Number.isInteger(score) && score >= 0 && score <= MAX_SCORE) return score;
  } catch { /* Private browsing */ }
  return 0;
}

export default function Game() {
  const { unlock, reduced, sound, close, prefs } = useSite();
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef(start());
  const held = useRef(new Set<string>());
  const best = useRef(0);
  const [mode, setMode] = useState<"play" | "pause" | "won">("play");
  const [hud, setHud] = useState({ altitude: 800, clips: 0, score: 0, best: 0 });
  const playing = mode === "play";

  function restart() {
    player.current = start();
    held.current.clear();
    setMode("play");
    canvas.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    best.current = readBest();
  }, []);

  useEffect(() => {
    const keys = held.current;
    function keyDown(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.code === "Escape") {
        e.preventDefault();
        if (!e.repeat) {
          if (playing) setMode("pause");
          else close();
        }
      } else if (e.code === "KeyR") {
        if (!e.repeat) restart();
      } else if (playing && ["KeyA", "KeyD", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        if (e.code === "Space" && e.target instanceof HTMLButtonElement) return;
        e.preventDefault();
        if (e.code === "Space" && !e.repeat) player.current.jump = .12;
        else keys.add(e.code);
      }
    }
    const keyUp = (e: KeyboardEvent) => keys.delete(e.code);
    const pause = () => { if (playing) setMode("pause"); };
    const visibility = () => { if (document.hidden) pause(); };
    const dialog = canvas.current!.closest("dialog")!;
    dialog.addEventListener("keydown", keyDown);
    dialog.addEventListener("keyup", keyUp);
    window.addEventListener("blur", pause);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      keys.clear();
      dialog.removeEventListener("keydown", keyDown);
      dialog.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", pause);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [playing, close]);

  useEffect(() => {
    if (!playing) return;
    canvas.current!.focus({ preventScroll: true });
    const draw = makeScene(canvas.current!, reduced, prefs.snow);
    const keys = held.current;
    let camera: number = route[player.current.landed][1];
    let last = performance.now();
    let nextDraw = 0;
    let elapsed = 0;
    let remaining = 0;
    let frame = 0;
    let lastLevel = -1;
    let lastX = -1;
    let lastClips = -1;

    function tick(now: number) {
      const dt = Math.max(0, Math.min(.05, (now - last) / 1000));
      const p = player.current;
      last = now;
      elapsed += dt;
      remaining += dt;
      const direction = Number(keys.has("ArrowRight") || keys.has("KeyD"))
        - Number(keys.has("ArrowLeft") || keys.has("KeyA"));
      const idle = !direction && p.grounded && p.jump <= 0 && p.landed === lastLevel && p.x === lastX
        && Math.abs(camera - route[p.landed][1]) < .25;
      if (idle && (reduced || now < nextDraw)) {
        remaining = 0;
        frame = requestAnimationFrame(tick);
        return;
      }
      nextDraw = now + 65;
      while (remaining >= STEP) {
        if (advance(p, direction) === "slip") {
          sound();
          keys.clear();
          camera = route[p.landed][1];
        }
        remaining -= STEP;
      }
      const target = route[p.landed][1];
      if (reduced || !p.highest) camera = target;
      else camera += (target - camera) * (1 - Math.exp(-dt * 11));
      draw(p, camera, elapsed, direction !== 0);
      lastX = p.x;
      if (p.landed !== lastLevel || p.clips.size !== lastClips) {
        const score = p.highest * 200 + p.clips.size * 100;
        if (lastClips >= 0 && (p.clips.size > lastClips || (p.landed > lastLevel && p.landed % 4 === 0))) sound();
        lastLevel = p.landed;
        lastClips = p.clips.size;
        if (score > best.current) {
          best.current = score;
          try { localStorage.setItem(BEST, String(score)); } catch { /* Session only */ }
        }
        setHud({ altitude: 800 + p.landed * 200, clips: p.clips.size, score, best: best.current });
      }
      if (p.landed === SUMMIT) {
        unlock("goat");
        setMode("won");
      } else {
        frame = requestAnimationFrame(tick);
      }
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, reduced, prefs.snow, sound, unlock]);

  return (
    <div className="summit-game">
      <div className="summit-hud" role="status">
        <span><MountainsIcon />{hud.altitude} m</span>
        <span><LinkSimpleIcon /><span className="sr-only">Carabiners</span>{hud.clips}/{CLIPS}</span>
        <span><TrophyIcon />BEST {hud.best}</span>
      </div>
      <div className="summit-scene">
        <canvas ref={canvas} width={WIDTH} height={HEIGHT} tabIndex={0}
          aria-label="Climb to the summit, collect carabiners and avoid sharp ice. Flags mark checkpoints."
          aria-describedby="summit-keys" />
        {!playing && (
          <div className="summit-overlay">
            <strong role="status"><FlagIcon weight="fill" />{mode === "won" ? "SUMMIT REACHED" : "PAUSED"}</strong>
            <p>Score {hud.score} / {MAX_SCORE}</p>
            <div>
              <button className="btn primary" autoFocus onClick={mode === "won" ? restart : () => setMode("play")}>
                {mode === "won" ? "Play again" : "Continue"}
              </button>
              <button className="btn" onClick={close}>Exit</button>
            </div>
          </div>
        )}
      </div>
      <div className="summit-controls">
        <p id="summit-keys">A D / ← → move · Space jump · R restart · Esc pause</p>
        <div className="summit-touch">
          {(["ArrowLeft", "ArrowRight", "Space"] as const).map((code, i) => {
            const Icon = [ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon][i];
            return (
              <button key={code} disabled={!playing} aria-label={["Move left", "Move right", "Jump"][i]}
                onPointerDown={e => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  if (code === "Space") player.current.jump = .12;
                  else held.current.add(code);
                }}
                onLostPointerCapture={() => held.current.delete(code)}
                onClick={e => {
                  if (e.detail !== 0) return;
                  if (code === "Space") player.current.jump = .12;
                  else advance(player.current, i ? 1 : -1);
                }}>
                <Icon weight="bold" />{i === 2 && <span>Jump</span>}
              </button>
            );
          })}
        </div>
        <button aria-label="Restart" title="Restart (R)" onClick={restart}><ArrowClockwiseIcon /></button>
        <button aria-label="Pause" title="Pause (Esc)" disabled={!playing} onClick={() => setMode("pause")}>
          <PauseIcon weight="fill" />
        </button>
      </div>
    </div>
  );
}
