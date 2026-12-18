"use client";

import { useEffect, useRef, useState } from "react";
import { GearIcon, ListIcon, TerminalIcon, XIcon } from "@phosphor-icons/react";
import { Hiker } from "@/shared/Hiker";
import { useSite } from "@/shared/Site";
import { Panorama } from "./Panorama";
import { contours } from "./terrain";
import "./expedition.css";

const stages = ["home", "about", "stack", "contact"];
const heights = [800, 1500, 2800, 4000];
const specks = Array.from({ length: 60 }, (_, i) => (
  <i key={i} style={{ left: (i * 43.8 % 100) + "%", top: (i * 73.37 % 100) + "%", animationDelay: -i * 1.43 + "s" }} />
));

function Navigation({ current }: { current: number }) {
  const { open } = useSite();
  const [menu, toggle] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return (
    <header className="bar" onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
    }} onKeyDown={e => {
      if (e.key === "Escape" && menu) {
        toggle(false);
        button.current?.focus();
      }
    }}>
      <div className="wrap bar-inner">
        <a href="#home" aria-label="Damir, home" className="brand" onClick={() => toggle(false)}>
          <svg viewBox="0 0 24 14" className="pixel" fill="currentColor" aria-hidden>
            <path d="M0 14v-2h2v-2h2V8h2V6h2V4h2V2h2V0h2v2h2v2h2v2h2v2h2v2h2v4h-3v-2h-2v-2h-2V8h-2V6h-2V4h-1v2h-2v2H8v2H6v2H4v2Z" />
            <path d="M8 14v-2h2v-2h2V8h2v2h2v2h2v2Z" />
          </svg>
          ~/damir<span className="blink">_</span>
        </a>
        <nav id="sections" aria-label="Sections" data-open={menu}>
          {stages.slice(1).map((s, i) => (
            <a key={s} href={'#' + s} aria-current={current === i + 1 ? "location" : undefined} onClick={() => toggle(false)}>{s}</a>
          ))}
        </nav>
        <div className="bar-actions" onClick={() => toggle(false)}>
          <a href="#contact" className="available"><i />open to work</a>
          <button className="shortcut" onClick={() => open("terminal")} aria-label="Terminal" aria-keyshortcuts="Meta+k Control+k">
            <TerminalIcon size={20} weight="bold" /><kbd>⌘ K</kbd>
          </button>
          <button className="icon-button" onClick={() => open("settings")} aria-label="Settings"><GearIcon size={21} /></button>
        </div>
        <button className="icon-button nav-toggle" ref={button} onClick={() => toggle(!menu)} aria-label="Navigation" aria-controls="sections" aria-expanded={menu}>
          {menu ? <XIcon size={22} /> : <ListIcon size={22} />}
        </button>
      </div>
    </header>
  );
}

export function Expedition() {
  const { prefs, reduced, unlock, modal } = useSite();
  const [current, setCurrent] = useState(0);
  const terrain = useRef<HTMLCanvasElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const gauge = useRef<HTMLDivElement>(null);
  const reading = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!prefs.background) return;
    const map = terrain.current!;
    const observer = new ResizeObserver(() => contours(map));
    observer.observe(map);
    if (reduced || modal) return () => observer.disconnect();
    const layer = sky.current!;
    let frame = 0;
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        layer.style.setProperty("--x", e.clientX + "px");
        layer.style.setProperty("--y", e.clientY + "px");
        map.style.transform = "translate(" + (e.clientX / innerWidth - .5) * 12 + "px," + (e.clientY / innerHeight - .5) * 12 + "px)";
      });
    }
    const clear = () => layer.style.removeProperty("--x");
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", clear);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      clear();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", clear);
    };
  }, [prefs.background, prefs.theme, reduced, modal]);

  useEffect(() => {
    const bar = document.querySelector("header")!;
    const sections = stages.map(id => document.getElementById(id)!);
    const meter = gauge.current!;
    const layer = sky.current!;
    let stops: number[] = [];
    let frame = 0;
    let last = -1;
    let stopWalking = 0;
    let previousY = scrollY;
    function scroll() {
      frame = 0;
      const y = Math.max(0, scrollY);
      if (previousY !== y) {
        previousY = y;
        meter.classList.add("moving");
        clearTimeout(stopWalking);
        stopWalking = window.setTimeout(() => meter.classList.remove("moving"), 220);
      }
      let index = 0;
      while (index < 2 && y >= stops[index + 1]) index++;
      const fraction = Math.min(1, (y - stops[index]) / Math.max(1, stops[index + 1] - stops[index]));
      const altitude = Math.round(heights[index] + fraction * (heights[index + 1] - heights[index]));
      reading.current!.textContent = altitude.toLocaleString("en-US") + " m";
      meter.style.setProperty("--climb", (altitude - 800) / 32 + "%");
      layer.style.setProperty("--progress", String((altitude - 800) / 3200));
      const active = index + Number(y >= stops[index + 1] - Math.min(120, innerHeight * .16));
      if (active === last) return;
      last = active;
      setCurrent(active);
      if (active === 1) unlock("steps");
      if (active === 3) unlock("summit");
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(scroll); };
    function measure() {
      const max = document.documentElement.scrollHeight - innerHeight;
      stops = sections.map((s, i) => i === 0 ? 0 : Math.min(max, Math.round(s.getBoundingClientRect().top + scrollY - bar.clientHeight)));
      schedule();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    sections.forEach(s => observer.observe(s));
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      clearTimeout(stopWalking);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
    };
  }, [unlock]);

  return (
    <>
      <Navigation current={current} />
      <div ref={sky} className="sky" aria-hidden>
        <canvas ref={terrain} className="terrain" />
        <div className="distant"><Panorama /></div>
        <div className="stars">{specks}</div>
        {!reduced && prefs.snow && !modal && current >= 2 && <div className="flurries">{specks.slice(0, 24)}</div>}
      </div>
      <div ref={gauge} className="gauge" title="Simulated expedition altitude" aria-hidden>
        <svg viewBox="0 0 10 12" className="pixel flag" fill="currentColor">
          <path d="M1 0h1v12H1zM0 11h4v1H0z" />
          <path d="M2 0h4v1h4v5H6V5H2z" fill={current === 3 ? "var(--red)" : "currentColor"} />
        </svg>
        <div className="rail">
          {heights.map(h => <i key={h} style={{ bottom: (h - 800) / 32 + "%" }} />)}
          <div className="ascending">
            <svg viewBox="0 0 8 8" className="pixel"><Hiker /></svg>
          </div>
        </div>
        <span ref={reading}>800 m</span>
      </div>
    </>
  );
}
