import type { ComponentType } from "react";
import type { AcademyTopic, TopicSlug } from "@/data/system-design-curriculum";

type TopicLesson = {
  description: string;
  load: () => Promise<{ default: ComponentType<{ topic: AcademyTopic }> }>;
};

const lessons: Partial<Record<TopicSlug, TopicLesson>> = {
  "caching-fundamentals": { description: "Explore caching fundamentals through interactive examples and interview questions.", load: () => import("./part-02/building-blocks-lesson") },
  "redis-architecture": { description: "Explore redis architecture through interactive examples and interview questions.", load: () => import("./part-02/building-blocks-lesson") },
  "cdn-architecture": { description: "Explore cdn architecture through interactive examples and interview questions.", load: () => import("./part-02/building-blocks-lesson") },
  "database-indexing": { description: "Explore database indexing through interactive examples and interview questions.", load: () => import("./part-02/building-blocks-lesson") },
  "database-replication": { description: "Explore database replication through interactive examples and interview questions.", load: () => import("./part-02/building-blocks-lesson") },
  "database-partitioning": { description: "Explore database partitioning through interactive examples and interview questions.", load: () => import("./part-02/building-blocks-lesson") },
  "database-transactions": { description: "Explore database transactions through interactive examples and interview questions.", load: () => import("./part-02/building-blocks-lesson") },
  "message-queues": { description: "Explore message queues through interactive examples and interview questions.", load: () => import("./part-02/building-blocks-lesson") },
  "event-driven-architecture": { description: "Explore event driven architecture through interactive examples and interview questions.", load: () => import("./part-02/building-blocks-lesson") },
  "object-storage": { description: "Explore object storage through interactive examples and interview questions.", load: () => import("./part-02/building-blocks-lesson") },
  "rate-limiting": { description: "Explore rate limiting through interactive examples and interview questions.", load: () => import("./part-02/building-blocks-lesson") },
  "api-gateways": { description: "Explore api gateways through interactive examples and interview questions.", load: () => import("./part-02/building-blocks-lesson") },
  "application-architecture": { description: "Explore application architecture through examples, explanations, and interview questions.", load: () => import("./part-01/fundamentals-lesson") },
  "networking-fundamentals": { description: "Explore networking fundamentals through examples, explanations, and interview questions.", load: () => import("./part-01/fundamentals-lesson") },
  "api-fundamentals": { description: "Explore api fundamentals through examples, explanations, and interview questions.", load: () => import("./part-01/fundamentals-lesson") },
  "database-fundamentals": { description: "Explore database fundamentals through examples, explanations, and interview questions.", load: () => import("./part-01/fundamentals-lesson") },
  "data-storage-fundamentals": { description: "Explore data storage fundamentals through examples, explanations, and interview questions.", load: () => import("./part-01/fundamentals-lesson") },
  "performance-fundamentals": { description: "Explore performance fundamentals through examples, explanations, and interview questions.", load: () => import("./part-01/fundamentals-lesson") },
  "scalability-fundamentals": { description: "Explore scalability fundamentals through examples, explanations, and interview questions.", load: () => import("./part-01/fundamentals-lesson") },
  "reliability-and-availability": { description: "Explore reliability and availability through examples, explanations, and interview questions.", load: () => import("./part-01/fundamentals-lesson") },
  "system-design-workflow": { description: "Explore system design workflow through examples, explanations, and interview questions.", load: () => import("./part-01/fundamentals-lesson") },
  "introduction-to-system-design": {
    description: "Explore system design fundamentals through an interactive grocery app, from requests and components to scaling, reliability, and trade-offs.",
    load: () => import("./part-01/introduction-to-system-design/lesson"),
  },
  "reverse-proxies": {
    description: "Follow requests through a reverse proxy and explore routing, TLS, caching, headers, and failure handling.",
    load: () => import("./part-02/reverse-proxies/lesson"),
  },
  "dns-architecture": {
    description: "Explore DNS resolution, records, caching, delegation, and failure scenarios through an interactive lookup journey.",
    load: () => import("./part-02/dns-architecture/lesson"),
  },
  "how-the-internet-works": {
    description: "Trace a browser request from DNS to the rendered page. Explore caching, a failed lookup, TCP, TLS, and HTTP/3 in an interactive simulator.",
    load: () => import("./part-01/how-the-internet-works/lesson"),
  },
  "client-server-architecture": {
    description: "Follow a web request through the browser, API, and database. Compare a successful read, a write, and failures in an interactive simulator.",
    load: () => import("./part-01/client-server-architecture/lesson"),
  },
};

export function getTopicLesson(slug: TopicSlug) {
  return lessons[slug];
}
