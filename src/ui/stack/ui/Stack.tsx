"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { CircuitryIcon, ListBulletsIcon, SquaresFourIcon } from "@phosphor-icons/react";
import { useSite } from "@/shared/Site";
import { groups, type Technology } from "../catalog";
import { Mark } from "./Marks";
import "./stack.css";

const Architecture = dynamic(() => import("./Architecture"), {
  loading: () => <p className="stack-loading" role="status">Loading simulation…</p>,
});

const views = [
  ["inventory", SquaresFourIcon],
  ["architecture", CircuitryIcon],
  ["list", ListBulletsIcon],
] as const;

function Inventory() {
  const { sound } = useSite();
  const [selection, select] = useState<Technology>(groups[2].items[0]);
  const [preview, show] = useState<Technology>();
  const [name, type, note] = preview ?? selection;
  const category = groups.find(group => group.items.some(item => item[0] === name))!.title;

  return (
    <div className="inventory">
      <div className="inventory-grid" role="radiogroup" aria-label="Inspect a technology">
        {groups.map(({ title, items }) => (
          <div className="inventory-row" key={title} role="group" aria-label={title}>
            <h3>{title}</h3>
            <div className="inventory-slots">
              {items.map(item => (
                <label
                  key={item[0]}
                  data-active={item[0] === name}
                  onPointerEnter={e => { if (e.pointerType !== "touch") show(item); }}
                  onPointerLeave={() => show(undefined)}
                >
                  <input
                    type="radio"
                    name="technology"
                    value={item[0]}
                    checked={selection === item}
                    onFocus={() => show(undefined)}
                    onChange={() => { select(item); sound(); }}
                  />
                  <Mark name={item[0]} />
                  {item[0]}
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="tech-spec" aria-live="polite" aria-atomic="true">
        <div className="tech-display"><Mark name={name} /></div>
        <h3>{name}</h3>
        <dl>
          <div><dt>Category</dt><dd>{category}</dd></div>
          <div><dt>Type</dt><dd>{type}</dd></div>
          <div><dt>Status</dt><dd>Equipped</dd></div>
        </dl>
        <p>{note}</p>
      </div>
    </div>
  );
}

export function StackSection() {
  const [view, setView] = useState<typeof views[number][0]>("inventory");
  const { sound } = useSite();

  return (
    <section className="wrap stage" id="stack">
      <p className="section-label">02 // stack</p>
      <div className="stack-header">
        <h2>TECH I USE</h2>
        <div className="stack-views" role="group" aria-label="Stack view">
          {views.map(([name, Icon]) => (
            <button key={name} aria-pressed={view === name} onClick={() => { setView(name); sound(); }}>
              <Icon size={18} aria-hidden="true" /> {name}
            </button>
          ))}
        </div>
      </div>
      {view === "inventory" && <Inventory />}
      {view === "architecture" && <Architecture />}
      {view === "list" && (
        <dl className="stack-list">
          {groups.map(({ title, items }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{items.map(([name]) => <span key={name}>{name}</span>)}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
