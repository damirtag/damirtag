"use client";

import { useEffect, useState } from "react";
import { localTime } from "./profile";

export function Location() {
  const [time, setTime] = useState("");
  const [show, setShow] = useState(false);

  useEffect(() => {
    const tick = () => setTime(localTime.format(new Date()));
    tick();
    const interval = setInterval(tick, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <button className="location" onClick={() => setShow(!show)}
      onBlur={() => setShow(false)} onKeyDown={e => e.key === "Escape" && setShow(false)}
      aria-expanded={show}>
      Almaty, KZ <time>{time}</time>
      <span className="location-detail">Almaty, Kazakhstan<br />43.24° N · 76.89° E<br />{time} · UTC+5</span>
    </button>
  );
}
