export const links = {
  http: ["Client", "Nginx", "HTTP requests enter through the proxy. Responses travel back along the same path."],
  proxy: ["Nginx", "NestJS", "Nginx forwards the request to the API. An offline app leaves the proxy without a response."],
  cache: ["NestJS", "Redis", "The API looks for a saved result. After a miss it can save a fresh copy here."],
  query: ["NestJS", "PostgreSQL", "When there is no cached copy, the API sends a query to the database."],
  publish: ["NestJS", "NATS", "The API publishes a read event without calling the worker directly."],
  subscribe: ["NATS", "Go", "A worker subscribes to read events and handles them separately from the API."],
} as const;

type Hop = { link: keyof typeof links; back?: boolean; message?: string; write?: boolean };
type State = {
  cache: "off" | "empty" | "warm";
  offline: boolean;
  hops: Hop[];
  remaining: number;
  log: string[];
};

export const initial: State = {
  cache: "empty", offline: false, hops: [], remaining: 0,
  log: ["Ready. Send a request to begin."],
};

function request({ cache, offline }: State): Hop[] {
  const hops: Hop[] = [{ link: "http", message: "GET /summit" }, { link: "proxy" }];
  if (offline) {
    return [...hops, { link: "http", back: true, message: "502 Bad Gateway · API offline" }];
  }
  const hit = cache === "warm";
  if (cache !== "off") {
    hops.push({ link: "cache" }, { link: "cache", back: true, message: hit ? "HIT · Redis has a copy" : "MISS · no copy in Redis" });
  }
  if (!hit) {
    hops.push({ link: "query", message: cache === "off" ? "Cache off · query PostgreSQL" : "Query PostgreSQL" }, { link: "query", back: true });
    if (cache !== "off") hops.push({ link: "cache", message: "Redis saves a copy", write: true });
  }
  return [
    ...hops,
    { link: "publish", message: "NATS receives a read event" },
    { link: "proxy", back: true },
    { link: "http", back: true, message: hit ? "200 OK · served from Redis" : "200 OK · served from PostgreSQL" },
    { link: "subscribe", message: "Go processes the event" },
  ];
}

type Action = "send" | "load" | "restart" | "online" | "toggle" | "reset" | "tick";

export function simulate(state: State, action: Action): State {
  const log = (message: string) => [...state.log.slice(-5), message];

  switch (action) {
    case "reset":
      return initial;
    case "online":
      return { ...state, offline: false, log: log("NestJS back online") };
    case "toggle": {
      const enabled = state.cache === "off";
      return { ...state, cache: enabled ? "empty" : "off", log: log(enabled ? "Cache enabled · empty" : "Cache disabled") };
    }
    case "restart": {
      const next = { ...state, offline: true, log: log("Restarting NestJS · testing API") };
      return { ...next, hops: request(next) };
    }
    case "send":
    case "load":
      return { ...state, hops: request(state), remaining: action === "load" ? 3 : 0 };
    case "tick": {
      const [hop, ...hops] = state.hops;
      const next = { ...state, hops };
      if (hop.message) next.log = log(hop.message);
      if (hop.write) next.cache = "warm";
      if (!hops.length && state.remaining > 0) {
        next.remaining--;
        next.hops = request(next);
      }
      return next;
    }
  }
}
