"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpIcon, ArrowUpRightIcon, CheckIcon, CoffeeIcon, CopyIcon, EnvelopeSimpleIcon,
  FlagBannerIcon, GithubLogoIcon, LinkedinLogoIcon, TelegramLogoIcon,
} from "@phosphor-icons/react";
import { contacts, email } from "@/shared/profile";
import { useSite } from "@/shared/Site";
import { SilhouetteSvg } from "./Footer.silhouette";
import "./footer.css";

const channels = [
  ["Email", EnvelopeSimpleIcon, "sudo mail damir"],
  ["Telegram", TelegramLogoIcon, "ping @damirtag"],
  ["GitHub", GithubLogoIcon, "git clone damir"],
  ["LinkedIn", LinkedinLogoIcon, "connect --formally"],
] as const;

function Play() {
  const { open, modal } = useSite();
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (modal) return;
    const play = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target !== document.body || scrollY + innerHeight < document.documentElement.scrollHeight - 2) return;
      const rect = button.current!.getBoundingClientRect();
      if (rect.top >= 0 && rect.bottom <= innerHeight) {
        e.preventDefault();
        open("game");
      }
    };
    window.addEventListener("keydown", play);
    return () => window.removeEventListener("keydown", play);
  }, [modal, open]);

  return (
    <div className="play">
      <p>You’ve reached the end of my website.<br />But can you reach the summit?</p>
      <button ref={button} onClick={() => open("game")} aria-label="Play summit.exe" aria-keyshortcuts="Space">
        <span aria-hidden>[ </span><span className="play-key">PRESS SPACE</span><span className="play-tap">TAP</span> TO PLAY<span aria-hidden> ]</span>
      </button>
    </div>
  );
}

export default function Footer() {
  const { sound } = useSite();
  const footer = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState("");
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(""), 3000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied("copied!");
      sound();
    } catch {
      setCopied("select to copy");
    }
  }

  return (
    <footer ref={footer} id="contact">
      <div className="wrap stage">
        <p className="section-label">03 // contact</p>
        <h2>GET IN TOUCH</h2>
        <p className="summit"><FlagBannerIcon weight="fill" /> Summit reached. <span>Open to work and collaboration.</span></p>
        <div className="channels">
          {channels.map(([label, Icon, cmd]) => (
            <a href={contacts[label]} key={label} target="_blank" rel="noopener noreferrer">
              <Icon size={26} weight="duotone" />
              <span>{label}<small>$ {cmd}</small></span>
              <ArrowUpRightIcon size={17} />
            </a>
          ))}
        </div>
        <div className="address">
          <span>{email}</span>
          <button className="icon-button" aria-label="Copy email" onClick={copy}>
            {copied === "copied!" ? <CheckIcon size={18} /> : <CopyIcon size={18} />}
          </button>
          <span role="status">{copied}</span>
        </div>
        <Play />
        <div className="credits">
          <span>© {new Date().getFullYear()} damirtag</span>
          <span>built with <CoffeeIcon size={17} /> and stubbornness</span>
          <a href="#home">back to base <ArrowUpIcon size={16} /></a>
        </div>
      </div>
      <SilhouetteSvg triggerRef={footer} />
    </footer>
  );
}
