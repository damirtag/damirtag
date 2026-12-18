import { ArrowsLeftRightIcon, BroadcastIcon, DatabaseIcon, GitBranchIcon, LinuxLogoIcon, PaperPlaneTiltIcon, PlugsIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import type { Technology } from "../catalog";

const marks: Record<Technology[0], ReactNode> = {
  Go: <path strokeWidth="2.6" d="M0 8h6M1 12h3M0 16h4M15 9Q14 7 12 7c-6 0-8 10-2.5 10q4 0 5-5H10M20 7c-4 0-6 10-1 10s6-10 1-10Z" />,
  TypeScript: <path strokeWidth="2" d="M2 2h20v20H2zM5 10h7m-3.5 0v9M19 11c-3-3-7 1-3 3s2 6-3 3" />,
  Python: [0, 180].map(a =>
    <path key={a} transform={`rotate(${a} 12 12)`} fill="currentColor" fillRule="evenodd" stroke="none"
      d="M7 7V4Q7 1 12 1T17 4v4q0 3-3 3h-4q-5 0-5 5v1H4q-3 0-3-5t3-5h8V6H7ZM9 3a1 1 0 1 0 0 2 1 1 0 1 0 0-2" />
  ),
  SQL: <DatabaseIcon size={24} />,
  NestJS: <path d="M4 6q4-4 9-1 5 3 4-3 8 6 0 9 6-1 5-6 4 14-11 17 6-3 4-8-2 7-11 6 6-2 4-6L2 11l1-3 5-3M7 8h2" />,
  "Node.js": <path d="m12 1 9.5 5.5v11L12 23l-9.5-5.5v-11zM10 7v7q0 4-4 1m12-6c-2-3-7 0-3 2s2 6-2 4" />,
  Gin: <path d="M3 5h18l-9 10v6m-5 0h10M7 9h10m-3-1 6-7" />,
  GraphQL: <>
    <path d="m12 2 9 5v10l-9 5-9-5V7zM12 2l9 15H3Z" />
    {[0,60,120,180,240,300].map(a => <circle key={a} transform={`rotate(${a} 12 12)`} cx="12" cy="2" r="2" stroke="none" fill="currentColor" />)}
  </>,
  gRPC: <ArrowsLeftRightIcon size={24} />,
  REST: <PlugsIcon size={24} />,
  WebSockets: <BroadcastIcon size={24} />,
  PostgreSQL: <path strokeWidth="1.5" d="M12 3C-1-3 0 9 4 16q1 2 4-2c-3-6 0-12 6-12 10 0 9 6 6 12l3 1q-1 2-6 2c0 7-6 8-6 0q-4 2-5 0l4-2Q7 14 8 9q2-1 3 1v5m1-12q5 0 6 6-3 0-1 8M9 11h1m7 0h1" />,
  Redis: <path d="M1 7 12 2l11 5-11 5zM1 11l11 5 11-5M1 15l11 5 11-5M9 7h6" />,
  MongoDB: <path d="M12 1C7 7 4 15 12 21 20 15 17 7 12 1Zm0 8v14" />,
  Kafka: <>
    <path d="M8 6v12m3-8 5-3m-5 7 5 3" />
    <circle cx="8" cy="12" r="4" />
    {[[8,3],[8,21],[18,6],[18,18]].map(([x,y]) => <circle key={y} cx={x} cy={y} r="2.5" />)}
  </>,
  NATS: <PaperPlaneTiltIcon size={24} />,
  Docker: <path fill="currentColor" stroke="none" d="M1 12h16q-1-3 1-5 2 1 2 3 3 0 4 1-1 2-4 2Q17 21 9 21q-8 0-8-9ZM3 8h3v3H3zm4 0h3v3H7zm4 0h3v3h-3zM7 4h3v3H7zm4 0h3v3h-3zm0-4h3v3h-3z" />,
  Nginx: <path strokeWidth="2.3" d="m12 1 9.5 5.5v11L12 23l-9.5-5.5v-11zM8 16V8l8 8V8" />,
  Linux: <LinuxLogoIcon size={24} />,
  "CI/CD": <GitBranchIcon size={24} />,
  React: <>
    <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    {[0,60,120].map(a => <ellipse key={a} transform={`rotate(${a} 12 12)`} cx="12" cy="12" rx="11" ry="4" />)}
  </>,
  "Next.js": <>
    <circle cx="12" cy="12" r="10.5" />
    <path d="M8 17V7l11 14M16 7v7" />
  </>,
  Tailwind: <path fill="currentColor" stroke="none" d="M5 11q3-9 10-4 5 4 9 0-3 9-10 4-5-4-9 0ZM0 17q3-9 10-4 5 4 9 0-3 9-10 4-5-4-9 0Z" />,
};

export function Mark({ name }: { name: Technology[0] }) {
  return (
    <svg className="tech-mark" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
      {marks[name]}
    </svg>
  );
}
