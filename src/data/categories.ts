import { CategoryMeta, ClusterMeta } from "./types";

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "language-cs-web",
    order: 1,
    title: "Language, Core CS & Web",
    shortTitle: "Lang & Web",
    description:
      "Python, algoritma & struktur data, engineering craft, serta Frontend & TypeScript modern.",
  },
  {
    id: "backend-api-security",
    order: 2,
    title: "Backend, API & Security",
    shortTitle: "Backend & Sec",
    description:
      "HTTP/Networking, desain REST API, autentikasi, keamanan aplikasi, dan reliability.",
  },
  {
    id: "data-storage-pipelines",
    order: 3,
    title: "Data, Storage & Pipelines",
    shortTitle: "Data & DB",
    description:
      "Database SQL/NoSQL, indexing, transaksi, ETL/ELT, CDC, lakehouse, dan data lifecycle.",
  },
  {
    id: "architecture-distributed",
    order: 4,
    title: "Architecture & Distributed Systems",
    shortTitle: "Arch & Dist.",
    description:
      "System design, microservices, caching, Kafka/RabbitMQ, konsensus, dan sistem terdistribusi.",
  },
  {
    id: "deployment-monitoring",
    order: 5,
    title: "Deployment, Post-Deployment & Monitoring",
    shortTitle: "Deploy & Ops",
    description:
      "Docker/Kubernetes, CI/CD, verifikasi release staging/prod, observability, CSV/file streaming, dan production craft.",
  },
  {
    id: "fde-sdlc",
    order: 6,
    title: "FDE, SDLC & Client Engineering",
    shortTitle: "FDE & SDLC",
    description:
      "Forward Deployed Engineering, client discovery, pushback scope creep, de-escalation, SDLC iteratif, dan integrasi enterprise.",
  },
  {
    id: "ai-llm",
    order: 7,
    title: "AI & LLM Engineering",
    shortTitle: "AI & LLM",
    description:
      "Tokens, embeddings, RAG, hybrid search, structured outputs, tool calling/agents, evals, guardrails, dan MCP.",
  },
];

export const CLUSTER_MAP: Record<string, ClusterMeta> = Object.fromEntries(
  CLUSTERS.map((c) => [c.id, c])
);

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "python-fundamentals",
    clusterId: "language-cs-web",
    part: 1,
    title: "Python Fundamentals",
    shortTitle: "Python Basics",
    description:
      "Syntax, struktur data, functions, OOP, memory, dan error handling dasar.",
    color: "stone",
    accentHex: "#57534e",
    iconName: "Code2",
  },
  {
    id: "python-advanced",
    clusterId: "language-cs-web",
    part: 2,
    title: "Python Advanced & SWE Craft",
    shortTitle: "Python Adv & SWE",
    description:
      "Concurrency, GIL, asyncio, memory management, testing, dan clean code.",
    color: "stone",
    accentHex: "#57534e",
    iconName: "Cpu",
  },
  {
    id: "cs-engineering-craft",
    clusterId: "language-cs-web",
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
    id: "frontend-web-ts",
    clusterId: "language-cs-web",
    part: 13,
    title: "Frontend, Web & TypeScript",
    shortTitle: "Frontend & TS",
    description:
      "JS Event Loop, React rendering, TypeScript type system, Core Web Vitals, caching browser, dan a11y.",
    color: "stone",
    accentHex: "#c2410c",
    iconName: "Layout",
  },
  {
    id: "http-networking",
    clusterId: "backend-api-security",
    part: 3,
    title: "HTTP & Networking",
    shortTitle: "HTTP & Network",
    description:
      "Protokol HTTP/HTTPS, status codes, headers, DNS, TCP/UDP, CORS, dan cookies.",
    color: "stone",
    accentHex: "#57534e",
    iconName: "Globe",
  },
  {
    id: "backend-api",
    clusterId: "backend-api-security",
    part: 4,
    title: "Backend API Engineering",
    shortTitle: "Backend API",
    description:
      "REST design, request lifecycle, pagination, rate limiting, middleware, dan webhooks.",
    color: "stone",
    accentHex: "#57534e",
    iconName: "Server",
  },
  {
    id: "auth-security",
    clusterId: "backend-api-security",
    part: 6,
    title: "Auth, Security & Reliability",
    shortTitle: "Security & Auth",
    description:
      "OAuth 2.0, JWT, hashing, OWASP, RBAC/ABAC, idempotency, dan circuit breaker.",
    color: "stone",
    accentHex: "#57534e",
    iconName: "ShieldCheck",
  },
  {
    id: "database-sql",
    clusterId: "data-storage-pipelines",
    part: 5,
    title: "Database & SQL",
    shortTitle: "Database & SQL",
    description:
      "SQL vs NoSQL, indexing, ACID, transactions, locking, N+1, replication, dan sharding.",
    color: "stone",
    accentHex: "#57534e",
    iconName: "Database",
  },
  {
    id: "data-workflows-lifecycle",
    clusterId: "data-storage-pipelines",
    part: 12,
    title: "Data Workflows & Lifecycle",
    shortTitle: "Data Workflows",
    description:
      "ETL/ELT, OLTP vs OLAP, CDC, Medallion, DAG orchestration, schema evolution, lineage, dan data retention.",
    color: "stone",
    accentHex: "#c2410c",
    iconName: "GitBranch",
  },
  {
    id: "system-design",
    clusterId: "architecture-distributed",
    part: 7,
    title: "System Design & Architecture",
    shortTitle: "System Design",
    description:
      "Monolith vs Microservices, Clean Architecture, DDD, caching, CQRS, dan Saga.",
    color: "stone",
    accentHex: "#57534e",
    iconName: "Layers",
  },
  {
    id: "distributed-systems",
    clusterId: "architecture-distributed",
    part: 8,
    title: "Distributed Systems & Messaging",
    shortTitle: "Distributed Sys",
    description:
      "Kafka, RabbitMQ, delivery semantics, DLQ, backpressure, event sourcing, dan CAP.",
    color: "stone",
    accentHex: "#57534e",
    iconName: "Workflow",
  },
  {
    id: "devops-infra",
    clusterId: "deployment-monitoring",
    part: 9,
    title: "DevOps, Deployment & Infra",
    shortTitle: "DevOps & Infra",
    description:
      "Docker, Kubernetes, CI/CD, Nginx, blue-green/rolling deployment, health check, dan IaC.",
    color: "stone",
    accentHex: "#57534e",
    iconName: "Container",
  },
  {
    id: "monitoring-prod",
    clusterId: "deployment-monitoring",
    part: 10,
    title: "Monitoring & Production Eng",
    shortTitle: "Observability",
    description:
      "Logs, metrics, traces, P95/P99, SLI/SLO/SLA, debugging produksi, dan incident response.",
    color: "stone",
    accentHex: "#57534e",
    iconName: "Activity",
  },
  {
    id: "post-deploy-field-craft",
    clusterId: "deployment-monitoring",
    part: 15,
    title: "Post-Deploy, File Processing & Storage",
    shortTitle: "Deploy & Files",
    description:
      "Verifikasi staging/prod, parsing & streaming CSV/JSON/JSONL, GCS/S3 multipart & signed URL, kompresi, dan file craft.",
    color: "stone",
    accentHex: "#c2410c",
    iconName: "Rocket",
  },
  {
    id: "ai-llm-engineering",
    clusterId: "ai-llm",
    part: 14,
    title: "AI & LLM Engineering",
    shortTitle: "AI / LLM Eng",
    description:
      "Tokens, embeddings, RAG, structured outputs, tool calling/agents, evals, guardrails, dan MCP.",
    color: "stone",
    accentHex: "#c2410c",
    iconName: "Sparkles",
  },
  {
    id: "fde-sdlc-client",
    clusterId: "fde-sdlc",
    part: 16,
    title: "FDE, SDLC & Client Engineering",
    shortTitle: "FDE & SDLC",
    description:
      "Client discovery, pushback scope creep, de-escalation insiden, SDLC iteratif, dan integrasi sistem enterprise klien.",
    color: "stone",
    accentHex: "#c2410c",
    iconName: "Users",
  },
];

export const CATEGORY_MAP: Record<string, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
);

export const STANDARD_LEVELS = ["Junior", "Mid", "Senior", "Staff"] as const;
export const LEVELS = ["Junior", "Mid", "Senior", "Staff", "Advanced"] as const;
