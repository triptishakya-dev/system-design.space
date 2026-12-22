import type { ComponentType } from "react";
import type { AcademyTopic, TopicSlug } from "@/data/system-design-curriculum";

type TopicLesson = {
  description: string;
  load: () => Promise<{ default: ComponentType<{ topic: AcademyTopic }> }>;
};

const lessons: Partial<Record<TopicSlug, TopicLesson>> = {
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
