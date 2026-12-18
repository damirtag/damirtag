import { useEffect, useReducer, useRef, useState } from "react";
import { ArrowCounterClockwiseIcon, BrowserIcon } from "@phosphor-icons/react";
import { useSite } from "@/shared/Site";
import { initial, links, simulate } from "../simulation";
import { Mark } from "./Marks";
import "./architecture.css";

const services = [
  ["Client", "1 / 1", "Browser", "Starts a request for summit data. Try sending it twice to see the difference a cache makes."],
  ["Nginx", "1 / 3", "Proxy", "Forwards requests to the application. If the application is down, the browser gets a gateway error."],
  ["NestJS", "3 / 3", "Node.js API", "Checks Redis first, queries PostgreSQL if necessary and tells NATS about the read."],
  ["Redis", "3 / 1", "Cache", "A hit means the data is already in memory. A miss means the API needs to ask the database."],
  ["PostgreSQL", "3 / 5", "Database", "Holds the original records. The API reads them here when the cache is empty or switched off."],
  ["NATS", "5 / 3", "Messaging", "Delivers read events to a subscriber so the API can respond without waiting for the worker."],
  ["Go", "5 / 1", "Worker", "Processes read events in the background. This work can continue after the browser gets its response."],
] as const;

const wires = [
  ["http", "1 / 2", "right"],
  ["proxy", "2 / 3", "down"],
  ["cache", "3 / 2", "left"],
  ["query", "3 / 4", "right"],
  ["publish", "4 / 3", "down"],
  ["subscribe", "5 / 2", "left"],
] as const;

export default function Architecture() {
  const { unlock, reduced, sound, modal } = useSite();
  const [state, dispatch] = useReducer(simulate, initial);
  const [detail, inspect] = useState<readonly [string, string]>(["Client", services[0][3]]);
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const paused = !visible || !!modal;
  const active = state.hops[0];
  const duration = reduced ? 100 : state.remaining ? 155 : 340;

  useEffect(() => {
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(host.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (paused || !active) return;
    const timer = setTimeout(() => dispatch("tick"), duration);
    return () => clearTimeout(timer);
  }, [paused, active, duration]);

  useEffect(() => {
    if (!state.offline) return;
    const timer = setTimeout(() => dispatch("online"), 5500);
    return () => clearTimeout(timer);
  }, [state.offline]);

  function run(action: "send" | "load" | "restart") {
    sound();
    unlock("architect");
    dispatch(action);
  }

  return (
    <div ref={host} className="architecture">
      <div className="network" role="group" aria-label="Simulated backend. Select a service or a connection to inspect it.">
        {services.map(([name, gridArea, role, note]) => {
          const offline = name === "NestJS" && state.offline;
          const status = name === "Redis" ? state.cache : offline ? "offline" : role;
          return (
            <button key={name} style={{ gridArea }} className="service" data-offline={offline}
              aria-pressed={name === detail[0]} onClick={() => inspect([name, note])}>
              {name === "Client" ? <BrowserIcon size={26} aria-hidden /> : <Mark name={name} />}
              {name}
              <small>{status}</small>
            </button>
          );
        })}
        {wires.map(([key, gridArea, direction]) => {
          const [from, to, note] = links[key];
          const label = `${from} → ${to}`;
          const flowing = active?.link === key;
          return (
            <button key={key} style={{ gridArea }} aria-label={label} aria-pressed={label === detail[0]}
              className={`wire ${direction}`} data-flowing={flowing}
              onClick={() => inspect([label, note])}
              onPointerEnter={e => { if (e.pointerType === "mouse") inspect([label, note]); }}>
              <span data-back={flowing && !!active.back}>
                {flowing && !reduced && <i key={String(active.back)} style={{
                  animationDuration: `${duration}ms`,
                  animationPlayState: paused ? "paused" : "running",
                }} />}
              </span>
            </button>
          );
        })}
      </div>
      <div className="network-note" aria-live="polite">
        <strong>{detail[0]}</strong>
        <p>{detail[1]}</p>
      </div>
      <div className="network-actions">
        <button className="btn primary" disabled={!!active} onClick={() => run("send")}>send request</button>
        <button className="btn" disabled={!!active} onClick={() => run("load")}>simulate load</button>
        <button className="btn" disabled={!!active} aria-pressed={state.cache !== "off"}
          onClick={() => { sound(); dispatch("toggle"); }}>toggle cache</button>
        <button className="btn" disabled={!!active || state.offline} onClick={() => run("restart")}>restart service</button>
        <button className="btn" onClick={() => {
          sound();
          dispatch("reset");
          inspect(["Client", services[0][3]]);
        }}><ArrowCounterClockwiseIcon size={16} aria-hidden />reset</button>
      </div>
      <div className="network-log">
        <p>LOCAL SIMULATION</p>
        <ol role="log" aria-label="Simulation events">
          {state.log.map((message, index) => (
            <li key={index} data-error={message.startsWith("502")}>{message}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
