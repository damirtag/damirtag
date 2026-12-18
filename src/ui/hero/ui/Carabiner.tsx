"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowClockwiseIcon, ArrowCounterClockwiseIcon, ArrowsHorizontalIcon,
  LockSimpleIcon, LockSimpleOpenIcon, PauseIcon,
} from "@phosphor-icons/react";
import { useSite } from "@/shared/Site";
import type { createRenderer } from "./renderCarabiner";
import "./carabiner.css";

const home = { yaw: -.33, pitch: -.14 };
const clampPitch = (p: number) => Math.max(-1.45, Math.min(1.45, p));

function Dial() {
  return (
    <svg aria-hidden className="gear-dial" viewBox="0 0 400 400" fill="none" stroke="currentColor">
      <g transform="translate(200 200)">
        <circle r="138" strokeDasharray="2 6" opacity=".35" />
        <circle r="170" opacity=".32" />
        <circle r="176" pathLength="120" strokeWidth="4" strokeDasharray=".09 .91" opacity=".45" />
        <circle r="178" pathLength="24" strokeWidth="9" strokeDasharray=".027 .973" opacity=".8" />
        <path d="M0 -195v43 M0 195v-43 M-195 0h43 M195 0h-43" />
        <path d="M-153 0H153 M0 -153V153" strokeDasharray="3 5" opacity=".25" />
      </g>
      <path d="M16 358h12m-6 -6v12 M372 358h12m-6 -6v12 M16 46h12m-6 -6v12 M372 46h12m-6 -6v12" />
    </svg>
  );
}

export function Carabiner() {
  const { reduced, modal, unlock, sound } = useSite();
  const canvas = useRef<HTMLCanvasElement>(null);
  const leader = useRef<SVGPathElement>(null);
  const renderer = useRef<ReturnType<typeof createRenderer>>(null);
  const wake = useRef(() => {});
  const pose = useRef({ ...home, speed: 0, opening: 1, returnAt: 0, highlight: false });
  const drag = useRef({ x: 0, y: 0, time: 0, active: false, moved: false });
  const [open, setOpen] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [visible, setVisible] = useState(false);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (fallback) return;
    const el = canvas.current!;
    let intersecting = false;
    let disposed = false;
    const sync = () => setVisible(intersecting && !document.hidden && !!renderer.current);
    const onLoss = () => setFallback(true);
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    el.addEventListener("webglcontextlost", onLoss);
    import("./renderCarabiner").then(({ createRenderer }) => {
      if (disposed) return;
      renderer.current = createRenderer(el);
      if (!renderer.current) onLoss();
      else sync();
    }).catch(() => { if (!disposed) onLoss(); });
    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      el.removeEventListener("webglcontextlost", onLoss);
      renderer.current?.dispose();
      renderer.current = null;
    };
  }, [fallback]);

  useEffect(() => {
    if (!visible || fallback || modal) return;
    const el = canvas.current!;
    const line = leader.current!;
    const scene = renderer.current!;
    const m = pose.current;
    const target = open ? 1 : 0;
    let last = performance.now();
    let frame = 0;
    function request() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function draw(now: number) {
      frame = 0;
      const free = !drag.current.active && !reduced;
      // Cap idle rendering without throttling input or the gate mechanism.
      const idle = free && !spinning && now > m.returnAt + 1400 && m.opening === target;
      if (idle && now - last < 40) return request();
      const dt = Math.max(0, Math.min(60, now - last));
      last = now;
      if (free && spinning) {
        m.yaw += dt * (.00045 + .001 * Math.sin(m.yaw) ** 2);
      } else if (free && now < m.returnAt) {
        m.yaw += m.speed * dt;
        m.speed *= Math.exp(-dt / 190);
      } else if (free) {
        // Return along the shorter arc, even after several full turns.
        const angle = home.yaw + .1 * Math.sin(now / 1400) - m.yaw;
        const ease = 1 - Math.exp(-dt / 250);
        m.yaw += Math.atan2(Math.sin(angle), Math.cos(angle)) * ease;
        m.pitch += (home.pitch + .04 * Math.cos(now / 1100) - m.pitch) * ease;
      }
      const diff = target - m.opening;
      m.opening += reduced ? diff : Math.sign(diff) * Math.min(Math.abs(diff), dt / 540);
      const [x, y] = scene.draw(m.yaw, m.pitch, m.opening, m.highlight);
      const bend = Math.max(78, x - 12 - Math.abs(240 - y));
      line.setAttribute("d", `M5 240H${bend}L${x - 12} ${y}H${x}`);
      if (m.opening !== target || (free && (spinning || m.returnAt !== Infinity))) request();
    }
    wake.current = request;
    const resize = new ResizeObserver(() => {
      const limit = navigator.hardwareConcurrency <= 4 ? 640 : 1024;
      const size = Math.min(limit, Math.round(el.clientWidth * Math.min(devicePixelRatio, 2)));
      if (el.width !== size || el.height !== size) el.width = el.height = size;
      request();
    });
    resize.observe(el);
    request();
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      wake.current = () => {};
    };
  }, [visible, fallback, modal, open, reduced, spinning]);

  function toggleGate() {
    setOpen(value => !value);
    sound();
    unlock("gear");
  }

  function rotate(returnAt: number, spin = false) {
    setSpinning(spin);
    pose.current.speed = 0;
    pose.current.returnAt = returnAt;
    wake.current();
    unlock("gear");
  }

  function reset() {
    if (reduced) Object.assign(pose.current, home);
    rotate(0);
  }

  function highlight(value: boolean) {
    pose.current.highlight = value;
    wake.current();
  }

  const gateEvents = {
    onClick: toggleGate,
    onPointerEnter: () => highlight(true),
    onPointerLeave: () => highlight(false),
    onFocus: () => highlight(true),
    onBlur: () => highlight(false),
  };
  const GateIcon = open ? LockSimpleIcon : LockSimpleOpenIcon;
  const SpinIcon = spinning ? PauseIcon : ArrowClockwiseIcon;
  const action = open ? "close gate" : "open gate";
  return (
    <figure className="gear" aria-label="Interactive carabiner">
      <button
        type="button"
        className="gear-model"
        aria-label={`Carabiner, gate ${open ? "open" : "closed"}. Toggle gate`}
        aria-describedby={fallback ? undefined : "spin-hint"}
        onPointerDown={e => {
          if (fallback || !e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, time: e.timeStamp, active: true, moved: false };
          pose.current.speed = 0;
        }}
        onPointerMove={e => {
          if (!e.isPrimary || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const d = drag.current;
          const dx = e.clientX - d.x;
          const dy = e.pointerType === "touch" ? 0 : e.clientY - d.y;
          if (!d.moved) {
            if (Math.hypot(dx, dy) < 4) return;
            d.moved = true;
            setSpinning(false);
            unlock("gear");
          }
          const scale = 2 * Math.PI / e.currentTarget.clientWidth;
          const m = pose.current;
          m.yaw -= dx * scale;
          m.pitch = clampPitch(m.pitch - dy * scale);
          m.speed = Math.max(-.014, Math.min(.014, -dx * scale / Math.max(8, e.timeStamp - d.time)));
          d.x = e.clientX;
          d.y = e.clientY;
          d.time = e.timeStamp;
          wake.current();
        }}
        onLostPointerCapture={e => {
          if (!e.isPrimary) return;
          const d = drag.current;
          d.active = false;
          if (d.moved) {
            if (e.timeStamp - d.time > 80 || reduced) pose.current.speed = 0;
            pose.current.returnAt = performance.now() + 1600;
          }
          wake.current();
        }}
        onKeyDown={e => {
          if (fallback) return;
          const m = pose.current;
          switch (e.key) {
            case "Home": e.preventDefault(); reset(); return;
            case "ArrowLeft": m.yaw += Math.PI / 8; break;
            case "ArrowRight": m.yaw -= Math.PI / 8; break;
            case "ArrowUp": m.pitch = clampPitch(m.pitch + .25); break;
            case "ArrowDown": m.pitch = clampPitch(m.pitch - .25); break;
            default: return;
          }
          e.preventDefault();
          rotate(performance.now() + 2400);
        }}
        onClick={e => {
          if (fallback || !e.detail || !drag.current.moved) toggleGate();
        }}
        onDoubleClick={fallback ? undefined : reset}
      >
        <Dial />
        {fallback ? (
          <span className="gear-photo" style={{ backgroundPosition: open ? "left" : "right" }} />
        ) : (
          <canvas ref={canvas} aria-hidden />
        )}
        <svg aria-hidden className="gear-pointer" viewBox="0 0 400 400">
          <defs>
            <marker id="gate-marker" markerWidth="6" markerHeight="6" refX="3" refY="3">
              <rect width="6" height="6" fill="var(--accent)" stroke="var(--bg)" />
            </marker>
          </defs>
          <path ref={leader} d={fallback ? (open ? "M5 240H142L187 195H198" : "M5 240H78L89 203H97") : undefined}
            fill="none" stroke="currentColor" markerEnd="url(#gate-marker)" />
        </svg>
      </button>
      <span className="gear-id">EQUIPMENT <b>01</b></span>
      {!fallback && (
        <button type="button" className="gear-reset" aria-label="Reset orientation" title="Reset orientation (Home)" onClick={reset}>
          <ArrowCounterClockwiseIcon size={19} />
        </button>
      )}
      <button type="button" className="gear-gate" {...gateEvents}
        aria-label={`Gate ${open ? "open" : "closed"}. Click to ${action}`}>
        Gate <span>{open ? "open" : "closed"}</span>
      </button>
      <figcaption>
        {!fallback && (
          <>
            <span id="spin-hint">
              <ArrowsHorizontalIcon size={18} /> drag to rotate
              <span className="sr-only"> or use arrow keys. Double-click or press Home to reset orientation.</span>
            </span>
            {!reduced && (
              <button type="button" onClick={() => rotate(Infinity, !spinning)}>
                <SpinIcon size={16} /> {spinning ? "pause" : "spin"}
              </button>
            )}
          </>
        )}
        <button type="button" {...gateEvents}>
          <GateIcon size={16} /> {action}
        </button>
      </figcaption>
    </figure>
  );
}
