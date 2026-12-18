"use client";

import { CaretDoubleDownIcon, MapPinIcon, StackIcon, TerminalIcon, TranslateIcon, UserIcon } from "@phosphor-icons/react";
import { Location } from "@/shared/Location";
import { useSite } from "@/shared/Site";
import { Panorama } from "@/widgets/expedition/Panorama";
import { Carabiner } from "./Carabiner";
import "./hero.css";

export function HeroSection() {
  const { open } = useSite();
  return (
    <section id="home" aria-label="Introduction">
      <div className="wrap hero">
        <div className="bio">
          <p className="prompt"><span>~/damir</span> $ whoami<span className="blink">_</span></p>
          <h1>DAMIR<br />TAGILBAYEV</h1>
          <p className="role">Software Engineer <span>×</span> Mountaineer</p>
          <p className="summary">
            I build backends that hold up in production and own them end to end, from databases and messaging to deploys.
          </p>
          <ul className="meta">
            <li><MapPinIcon /><Location /><span className="dot">·</span> remote / relocation</li>
            <li><TranslateIcon />Kazakh <span className="dot">·</span> Russian <span className="dot">·</span> English</li>
          </ul>
          <div className="hero-actions">
            <a href="#about" className="btn primary"><UserIcon weight="bold" />about me</a>
            <a href="#stack" className="btn"><StackIcon />tech stack</a>
            <button className="btn" aria-label="Open terminal" onClick={() => open("terminal")}><TerminalIcon weight="bold" /></button>
          </div>
        </div>
        <Carabiner />
      </div>
      <Panorama />
      <a className="scroll-down" href="#about">scroll <CaretDoubleDownIcon weight="bold" size={17} /></a>
    </section>
  );
}
