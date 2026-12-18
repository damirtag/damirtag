export const groups = [
  {
    title: "languages",
    items: [
      ["Go", "Compiled language", "Goroutines and channels let a service handle many tasks at once."],
      ["TypeScript", "Typed JavaScript", "Checks data shapes and function calls before the JavaScript runs."],
      ["Python", "Scripting language", "A general-purpose language for APIs, automation and data pipelines."],
      ["SQL", "Query language", "Combines tables, filters records and updates data in transactions."],
    ],
  },
  {
    title: "backend",
    items: [
      ["NestJS", "Node.js framework", "Organizes server code into modules, controllers and injectable services."],
      ["Node.js", "JavaScript runtime", "An event loop handles network traffic while other operations wait for I/O."],
      ["Gin", "Go framework", "Routes HTTP requests to Go handlers through a chain of middleware."],
      ["GraphQL", "API query language", "Clients ask for specific fields from a typed schema in one request."],
      ["gRPC", "Remote procedure calls", "Services call methods defined in a shared contract, often using Protocol Buffers."],
      ["REST", "Architecture style", "An API can expose resources by URL and use HTTP methods to act on them."],
      ["WebSockets", "Network protocol", "Keeps a two-way connection open so either side can send updates."],
    ],
  },
  {
    title: "data & messaging",
    items: [
      ["PostgreSQL", "Relational database", "Stores related records in tables with transactions, constraints and indexes."],
      ["Redis", "In-memory store", "Keeps frequently requested values in memory and can expire them automatically."],
      ["MongoDB", "Document database", "Stores nested documents and supports queries on fields inside them."],
      ["Kafka", "Event streaming", "Retains streams of events in partitions so consumers can replay them."],
      ["NATS", "Messaging system", "Routes messages by subject so publishers and subscribers can work independently."],
    ],
  },
  {
    title: "infra",
    items: [
      ["Docker", "Container platform", "Packages code and dependencies into images for repeatable deployments."],
      ["Nginx", "Reverse proxy", "Accepts web traffic and routes requests to upstream application servers."],
      ["Linux", "Operating system kernel", "Manages processes, memory, networking and access to hardware."],
      ["CI/CD", "Delivery automation", "Automates builds, tests and releases as code changes."],
    ],
  },
  {
    title: "frontend",
    items: [
      ["React", "UI library", "Builds interfaces from components that update when their data changes."],
      ["Next.js", "React framework", "Combines routing, server rendering and interactive React components."],
      ["Tailwind", "CSS framework", "Composes styles from utility classes with shared spacing and color scales."],
    ],
  },
] as const;

export type Technology = typeof groups[number]["items"][number];

export const stackText = groups.map(({ title, items }) =>
  `${title}  →  ${items.map(([name]) => name).join(", ")}`
).join("\n");
