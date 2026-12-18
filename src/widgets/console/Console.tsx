"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { CheckIcon, TrophyIcon, XIcon } from "@phosphor-icons/react";
import { awards, defaults, options, themes, useSite } from "@/shared/Site";
import "./console.css";

const Game = dynamic(() => import("@/widgets/game/Game"), { ssr: false, loading: () => <p role="status">Loading summit.exe…</p> });
const Terminal = dynamic(() => import("./Terminal"), { ssr: false });

function Settings() {
  const { prefs, setPrefs, earned, sound, reduced } = useSite();
  return (
    <div className="settings">
      <fieldset>
        <legend>Color theme</legend>
        <div className="theme-list">
          {themes.map(theme => (
            <button key={theme} data-theme={theme} aria-pressed={prefs.theme === theme}
              onClick={() => { sound(); setPrefs({ ...prefs, theme }); }}>{theme}</button>
          ))}
        </div>
      </fieldset>
      {(Object.keys(options) as (keyof typeof options)[]).map(key => (
        <button className="option" key={key} role="switch"
          aria-checked={key === "reduced" ? reduced : prefs[key]}
          disabled={key === "reduced" && reduced && !prefs.reduced}
          onClick={() => { sound(); setPrefs({ ...prefs, [key]: !prefs[key] }); }}>
          {options[key]} {key === "reduced" && reduced && !prefs.reduced && "(system)"}
          <span />
        </button>
      ))}
      <details className="gallery">
        <summary><TrophyIcon size={19} /> Achievements <span>{earned.length} / {Object.keys(awards).length}</span></summary>
        <ul>
          {(Object.keys(awards) as (keyof typeof awards)[]).map(id => (
            <li key={id} className={earned.includes(id) ? "earned" : ""}>
              {earned.includes(id) ? <CheckIcon aria-label="Unlocked" /> : "·"}
              <span>{awards[id][0]}<small>{awards[id][1]}</small></span>
            </li>
          ))}
        </ul>
      </details>
      <button className="btn" onClick={() => setPrefs(defaults)}>Reset preferences</button>
    </div>
  );
}

export function Console() {
  const { modal, open, close } = useSite();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    function shortcuts(e: KeyboardEvent) {
      if (modal === "game" || e.isComposing || e.repeat || e.defaultPrevented) return;
      const editable = e.target instanceof HTMLElement && (e.target.isContentEditable || e.target.matches("input,select,textarea"));
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") ||
          (!editable && !e.altKey && !e.ctrlKey && !e.metaKey && e.key === "`")) {
        e.preventDefault();
        if (modal === "terminal") close();
        else open("terminal");
      }
    }
    window.addEventListener("keydown", shortcuts);
    return () => window.removeEventListener("keydown", shortcuts);
  }, [open, close, modal]);

  useEffect(() => {
    if (!modal) return;
    const el = dialog.current!;
    el.showModal();
    el.scrollTop = 0;
    el.querySelector<HTMLElement>("input,canvas")?.focus();
    return () => el.close();
  }, [modal]);

  if (!modal) return null;
  return (
    <dialog ref={dialog} className={'site-modal ' + modal + '-modal'} aria-labelledby="window-title"
      onCancel={e => { e.preventDefault(); close(); }}
      onClick={e => {
        if (e.target !== e.currentTarget) return;
        const r = e.currentTarget.getBoundingClientRect();
        if (e.clientX < r.x || e.clientX > r.right || e.clientY < r.y || e.clientY > r.bottom) close();
      }}>
      <div className="window-bar">
        <span id="window-title">~/damir/{modal === "game" ? "summit.exe" : modal}</span>
        <button className="icon-button" aria-label="Close" onClick={close}><XIcon size={18} /></button>
      </div>
      {modal === "terminal" ? <Terminal /> : modal === "settings" ? <Settings /> : <Game />}
    </dialog>
  );
}
