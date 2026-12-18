import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowElbowDownLeftIcon } from "@phosphor-icons/react";
import { themes, useSite } from "@/shared/Site";
import { biography, contacts, localTime, mountains } from "@/shared/profile";
import { stackText } from "@/ui/stack";

const commands = {
  help: "List commands", whoami: "Show personal information", about: "Read my biography",
  skills: "List technologies", stack: "Go to the tech stack", contact: "Show contact links",
  location: "Find my base", time: "Almaty time", mountains: "Off-screen interests",
  neofetch: "System profile", theme: "Cycle palettes or type theme <name>",
  settings: "Open preferences and achievements", game: "Play summit.exe",
  uptime: "Time since arrival", date: "Today in Almaty", clear: "Clear output", exit: "Close terminal",
};

const hidden = ["sudo hire damir", "rm -rf /", "git blame", "sudo make me a sandwich", "vim", "matrix", "coffee", "summit"];
const names = Object.keys(commands);
const suggestions = ["help", "whoami", "skills", "contact", "game"];
const identity = "Damir Tagilbayev · Software Engineer × Mountaineer\nAlmaty, Kazakhstan · Open to remote work and relocation";
const links = Object.entries(contacts);
type Entry = { command: string; output: ReactNode };

export default function Terminal() {
  const { close, open, prefs, setPrefs, unlock, reduced, sound } = useSite();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [line, setLine] = useState("");
  const [vim, setVim] = useState(false);
  const [matrix, setMatrix] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const history = useRef<string[]>([]);
  const position = useRef(0);
  const draft = useRef("");

  useEffect(() => {
    if (!vim) input.current?.focus();
  }, [vim]);

  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [entries, vim]);

  useEffect(() => {
    if (!matrix) return;
    const timeout = setTimeout(() => setMatrix(0), 4400);
    return () => clearTimeout(timeout);
  }, [matrix]);

  function navigate(id: string) {
    close();
    requestAnimationFrame(() => {
      const target = document.getElementById(id)!;
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    });
  }

  function execute(command: string): ReactNode {
    const [name, ...args] = command.split(" ");
    if (name === "theme") {
      const theme = args.length ? themes.find(x => x.toLowerCase() === args.join(" "))
        : themes[(themes.indexOf(prefs.theme) + 1) % themes.length];
      if (theme) setPrefs({ ...prefs, theme });
      return (theme ? "Active palette · " + theme : "Unknown palette") + "\n" + themes.join(" / ");
    }
    switch (command) {
      case "help": return Object.entries(commands).map(([key, value]) => key.padEnd(11) + value).join("\n");
      case "whoami": return identity;
      case "about": return biography;
      case "skills": return stackText;
      case "stack": navigate("stack"); return;
      case "contact": return links.map(([label, href]) => (
        <div key={label}><a href={href} target="_blank" rel="noopener noreferrer">{label} ↗</a> {href.replace(/^(https:\/\/|mailto:)/, "")}</div>
      ));
      case "location": return "Almaty, Kazakhstan · 43.24° N, 76.89° E · UTC+5";
      case "time": return localTime.format(new Date()) + " · Almaty";
      case "mountains": return mountains;
      case "neofetch": return [
        "       /\\       damir@almaty",
        "   /\\ /  \\      ---------------------",
        "  /  V /\\ \\     Focus    Backend engineering",
        " /    /  \\ \\    Speaks   Kazakh, Russian, English",
        "/____/____\\_\\   Shell    " + prefs.theme,
      ].join("\n");
      case "settings": open("settings"); return;
      case "game": open("game"); return;
      case "uptime": {
        const s = Math.floor(performance.now() / 1000);
        return Math.floor(s / 60) + "m " + s % 60 + "s on this page";
      }
      case "date": return new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Almaty", dateStyle: "full" });
      case "exit": close(); return;
      case "sudo hire damir": return <>Permission granted. Excellent decision. <a target="_blank" rel="noopener noreferrer" href={contacts.Telegram}>Open Telegram ↗</a></>;
      case "rm -rf /": return "Permission denied. Nice try, though.";
      case "git blame": return "It’s always me.";
      case "sudo make me a sandwich": return "Okay. 🥪";
      case "vim": setVim(true); return "Editor closed. No files were harmed.";
      case "matrix":
        if (!reduced) setMatrix(performance.now());
        return "01000100 01000001 01001101 01001001 01010010";
      case "coffee": return <span className="java"><span>{" ░ ░\n"}</span>{"█████▀█\n█████▀▀\n ▀▀▀   +1 coffee"}</span>;
      case "summit": navigate("contact"); return;
      default: return "Command not found. Type help for available commands.";
    }
  }

  function run(text: string) {
    const command = text.trim().replace(/\s+/g, " ").toLowerCase();
    if (!command) return;
    sound();
    unlock(hidden.includes(command) ? "secret" : "terminal");
    history.current = [...history.current.slice(-99), text];
    position.current = history.current.length;
    draft.current = "";
    setLine("");
    if (command === "clear") setEntries([]);
    else setEntries([...entries.slice(-99), { command: text, output: execute(command) }]);
    input.current?.focus();
  }

  const matches = names.filter(name => name.startsWith(line.trim().toLowerCase()));
  function keydown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Tab" && !e.shiftKey && line.trim() && matches.length && !names.includes(line)) {
      e.preventDefault();
      setLine(matches[0]);
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const list = history.current;
      if (position.current === list.length) draft.current = line;
      position.current = Math.min(list.length, Math.max(0, position.current + (e.key === "ArrowUp" ? -1 : 1)));
      setLine(list[position.current] ?? draft.current);
    }
  }

  if (vim) return (
    <div className="editor">
      <p>~<br />~<br />~  You found Vim. Finding the exit is the hard part.<br />~</p>
      <button autoFocus className="btn" onClick={() => setVim(false)}>:q! Exit Vim</button>
    </div>
  );
  return (
    <div className="shell">
      {matrix > 0 && <div key={matrix} className="matrix" aria-hidden>
        {Array.from({ length: 18 }, (_, i) => <span key={i} style={{ animationDelay: (i * 7 % 13) / 10 + "s" }}>011001010011110</span>)}
      </div>}
      <div ref={output} className="output" role="log" aria-label="Command output" tabIndex={0}>
        <p>Welcome to damir.top<br />Type <b>help</b> for commands. Try <b>Tab</b> to complete.</p>
        {entries.map(({ command, output }, i) => (
          <div key={i}><div><b>$</b> {command}</div>{output}</div>
        ))}
      </div>
      <form onSubmit={e => { e.preventDefault(); run(line); }}>
        <label htmlFor="command">~/damir $</label>
        <div className="command-line">
          <input id="command" ref={input} value={line} onChange={e => setLine(e.target.value)} onKeyDown={keydown}
            aria-label="Terminal input" autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} maxLength={300} />
          {!line && <span className="blink" />}
        </div>
        <button className="icon-button" type="submit" aria-label="Run command"><ArrowElbowDownLeftIcon size={20} /></button>
      </form>
      <div className="suggestions" aria-label="Suggestions">
        {(line && matches.length ? matches.slice(0, 5) : suggestions).map(name => (
          <button key={name} onClick={() => run(name)}>{name}</button>
        ))}
      </div>
    </div>
  );
}
