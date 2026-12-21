import { CategoryMeta } from "./types";

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "python-fundamentals",
    part: 1,
    title: "Python Fundamentals",
    shortTitle: "Python Basics",
    description:
      "Syntax, struktur data, functions, OOP, memory, dan error handling dasar.",
    color: "blue",
    accentHex: "#3b82f6",
    iconName: "Code2",
  },
  {
    id: "python-advanced",
    part: 2,
    title: "Python Advanced & SWE Craft",
    shortTitle: "Python Adv & SWE",
    description:
      "Concurrency, GIL, asyncio, memory management, testing, dan clean code.",
    color: "indigo",
    accentHex: "#6366f1",
    iconName: "Cpu",
  },
  {
    id: "http-networking",
    part: 3,
    title: "HTTP & Networking",
    shortTitle: "HTTP & Network",
    description:
      "Protokol HTTP/HTTPS, status codes, headers, DNS, TCP/UDP, CORS, dan cookies.",
    color: "sky",
    accentHex: "#0ea5e9",
    iconName: "Globe",
  },
  {
    id: "backend-api",
    part: 4,
    title: "Backend API Engineering",
    shortTitle: "Backend API",
    description:
      "REST design, request lifecycle, pagination, rate limiting, middleware, dan webhooks.",
    color: "emerald",
    accentHex: "#10b981",
    iconName: "Server",
  },
  {
    id: "database-sql",
    part: 5,
    title: "Database & SQL",
    shortTitle: "Database & SQL",
    description:
      "SQL vs NoSQL, indexing, ACID, transactions, locking, N+1, replication, dan sharding.",
    color: "amber",
    accentHex: "#f59e0b",
    iconName: "Database",
  },
  {
    id: "auth-security",
    part: 6,
    title: "Auth, Security & Reliability",
    shortTitle: "Security & Auth",
    description:
      "OAuth 2.0, JWT, hashing, OWASP, RBAC/ABAC, idempotency, dan circuit breaker.",
    color: "rose",
    accentHex: "#f43f5e",
    iconName: "ShieldCheck",
  },
  {
    id: "system-design",
    part: 7,
    title: "System Design & Architecture",
    shortTitle: "System Design",
    description:
      "Monolith vs Microservices, Clean Architecture, DDD, caching, CQRS, dan Saga.",
    color: "violet",
    accentHex: "#8b5cf6",
    iconName: "Layers",
  },
  {
    id: "distributed-systems",
    part: 8,
    title: "Distributed Systems & Messaging",
    shortTitle: "Distributed Sys",
    description:
      "Kafka, RabbitMQ, delivery semantics, DLQ, backpressure, event sourcing, dan CAP.",
    color: "fuchsia",
    accentHex: "#d946ef",
    iconName: "Workflow",
  },
  {
    id: "devops-infra",
    part: 9,
    title: "DevOps, Deployment & Infra",
    shortTitle: "DevOps & Infra",
    description:
      "Docker, Kubernetes, CI/CD, Nginx, blue-green/rolling deployment, health check, dan IaC.",
    color: "teal",
    accentHex: "#14b8a6",
    iconName: "Container",
  },
  {
    id: "monitoring-prod",
    part: 10,
    title: "Monitoring & Production Eng",
    shortTitle: "Observability",
    description:
      "Logs, metrics, traces, P95/P99, SLI/SLO/SLA, debugging produksi, dan incident response.",
    color: "orange",
    accentHex: "#f97316",
    iconName: "Activity",
  },
  {
    id: "cs-engineering-craft",
    part: 11,
    title: "Core CS, Algorithms & Craft",
    shortTitle: "Core CS & Craft",
    description:
      "Big-O, struktur data, Git workflow, design patterns, web rendering, dan engineering mindset.",
    color: "stone",
    accentHex: "#57534e",
    iconName: "Compass",
  },
  {
    id: "data-workflows-lifecycle",
    part: 12,
    title: "Data Workflows & Lifecycle",
    shortTitle: "Data Workflows",
    description:
      "ETL/ELT, OLTP vs OLAP, CDC, Medallion, DAG orchestration, schema evolution, lineage, dan data retention.",
    color: "stone",
    accentHex: "#c2410c",
    iconName: "GitBranch",
  },
];

export const CATEGORY_MAP: Record<string, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
);

export const STANDARD_LEVELS = ["Junior", "Mid", "Senior", "Staff"] as const;
export const LEVELS = ["Junior", "Mid", "Senior", "Staff", "Advanced"] as const;
