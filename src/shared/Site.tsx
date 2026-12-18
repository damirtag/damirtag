"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

export const themes = ["Phosphor", "Amber", "Arctic", "Lavender", "Monochrome"] as const;
export const options = {
  sound: "Sound effects", crt: "CRT effect", scanlines: "Scanlines",
  background: "Background effects", reduced: "Reduced motion",
  snow: "Pixel snow", notifications: "Achievement notifications",
};
export type Preferences = { theme: typeof themes[number] } & Record<keyof typeof options, boolean>;
export const defaults: Preferences = {
  theme: "Phosphor", sound: false, crt: true, scanlines: true, background: true,
  reduced: false, snow: true, notifications: true,
};

export const awards = {
  steps: ["First Steps", "Explore the trail past base camp"],
  terminal: ["Terminal Enjoyer", "Run a terminal command"],
  architect: ["System Architect", "Run a simulated request"],
  gear: ["Gear Inspector", "Inspect the carabiner"],
  theme: ["Theme Explorer", "Change the display palette"],
  summit: ["Summit Reached", "Reach the contact section"],
  secret: ["Curious Engineer", "Discover a hidden command"],
  goat: ["Mountain Goat", "Finish summit.exe"],
};
type Award = keyof typeof awards;
type Modal = "terminal" | "settings" | "game";

interface Site {
  prefs: Preferences;
  setPrefs: (prefs: Preferences) => void;
  reduced: boolean;
  modal: Modal | null;
  open: (modal: Modal) => void;
  close: () => void;
  earned: Award[];
  unlock: (award: Award) => void;
  sound: () => void;
}

const SiteContext = createContext<Site | null>(null);
export function useSite() {
  return useContext(SiteContext)!;
}

function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Session only */ }
}

function load(key: string) {
  try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; }
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [modal, open] = useState<Modal | null>(null);
  const [prefs, update] = useState(defaults);
  const [systemReduced, setSystemReduced] = useState(false);
  const [earned, setEarned] = useState<Award[]>([]);
  const [notice, setNotice] = useState("");
  const progress = useRef<Award[]>([]);
  const notify = useRef(true);
  const lastNotice = useRef(-Infinity);
  const audio = useRef<AudioContext | null>(null);
  const reduced = prefs.reduced || systemReduced;

  useEffect(() => {
    const stored = load("damir.settings");
    const initial = { ...defaults };
    if (themes.includes(stored?.theme)) initial.theme = stored.theme;
    for (const k of Object.keys(options) as (keyof typeof options)[]) {
      if (typeof stored?.[k] === "boolean") initial[k] = stored[k];
    }
    update(initial);
    const saved = load("damir.awards");
    if (Array.isArray(saved)) {
      progress.current = saved.filter(k => Object.hasOwn(awards, k));
      setEarned(progress.current);
    }
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setSystemReduced(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      audio.current?.close();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = prefs.theme;
    root.classList.toggle("reduce", reduced);
    root.classList.toggle("crt", prefs.crt);
    root.classList.toggle("scanlines", prefs.scanlines);
    root.classList.toggle("no-snow", !prefs.snow);
    root.classList.toggle("plain", !prefs.background);
    notify.current = prefs.notifications;
    if (!prefs.notifications) setNotice("");
  }, [prefs, reduced]);

  const unlock = useCallback((award: Award) => {
    if (progress.current.includes(award)) return;
    progress.current = [...progress.current, award];
    setEarned(progress.current);
    save("damir.awards", progress.current);
    const now = performance.now();
    if (notify.current && now - lastNotice.current > 6500) {
      lastNotice.current = now;
      setNotice(awards[award][0]);
    }
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2700);
    return () => clearTimeout(timer);
  }, [notice]);

  const setPrefs = (next: Preferences) => {
    if (prefs.theme !== next.theme) unlock("theme");
    save("damir.settings", next);
    update(next);
  };

  const sound = useCallback(() => {
    if (!prefs.sound || !window.AudioContext) return;
    const ctx = audio.current ??= new AudioContext();
    const voice = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    voice.type = "triangle";
    voice.frequency.setValueAtTime(1100, t).exponentialRampToValueAtTime(160, t + .045);
    gain.gain.setValueAtTime(.11, t).exponentialRampToValueAtTime(.001, t + .06);
    voice.connect(gain).connect(ctx.destination);
    voice.start();
    voice.stop(t + .065);
  }, [prefs.sound]);

  const close = useCallback(() => open(null), []);
  return (
    <SiteContext.Provider value={{ prefs, setPrefs, reduced, modal, open, close, earned, unlock, sound }}>
      {children}
      <div className="award-notice" role="status">
        {notice && <span>★ {notice}</span>}
      </div>
    </SiteContext.Provider>
  );
}
