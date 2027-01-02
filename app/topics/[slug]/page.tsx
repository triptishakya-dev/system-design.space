import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/navigation-link";
import { Shell } from "@/components/site";
import { NavSymbol } from "@/components/nav-symbol";
import { academyTopics, type AcademyTopic } from "@/data/system-design-curriculum";
import hero from "@/components/home-hero.module.css";
import { getTopicLesson } from "../_lessons/registry";
import { TopicBreadcrumb } from "../_lessons/topic-breadcrumb";
import styles from "./topic.module.css";

const dynamicTopics = academyTopics.filter(topic => topic.slug !== "load-balancing");
const topicBySlug = new Map<string, AcademyTopic>(dynamicTopics.map(topic => [topic.slug, topic]));

type TopicPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return dynamicTopics.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: TopicPageProps): Promise<Metadata> {
  const { slug } = await params;
  const topic = topicBySlug.get(slug);
  if (!topic) return {};

  const lesson = getTopicLesson(topic.slug);
  const title = `${topic.title} | System Design Academy`;
  const descriptions: Partial<Record<AcademyTopic["slug"], string>> = {
    "clean-architecture": "Learn the dependency rule, entities, use cases, adapters, and testing with a library checkout example.",
    "eventual-consistency-in-practice": "Explore replica lag, read-your-writes, concurrent updates, and reconciliation with an order-status example.",
    "distributed-id-generation": "Compare UUIDs, sequences, and Snowflake-style IDs, including worker identity, clock rollback, and restart safety.",
    "design-youtube": "Design an illustrative video platform with resumable uploads, transcoding, CDN playback, and approximate view counts.",
    "real-time-systems": "Learn real-time web architecture with WebSockets, SSE, WebRTC, presence, reconnection, and practical trade-offs.",
    "design-an-ai-inference-platform": "Design an illustrative AI inference platform: model serving, GPU scheduling, queues, batching, autoscaling, and failure handling.",
    "database-indexing": "Learn database indexing with B-trees, composite indexes, query plans, write costs, and practical examples.",
    "distributed-coordination": "Understand distributed locks, leases, leader coordination, fencing tokens, and stale-owner failures through examples.",
    "message-delivery-guarantees": "Compare at-most-once and at-least-once delivery, idempotency, deduplication, acknowledgements, and effectively-once effects.",
  };
  const description = lesson ? descriptions[topic.slug] ?? `${topic.title}: ${topic.summary} Explore explanations, examples and interview questions.` : `The ${topic.title} lesson is being prepared.`;
  return pageMetadata({title,description,path:`/topics/${slug}`,noindex:!lesson});
}

export default async function TopicPage({ params }: TopicPageProps) {
  const { slug } = await params;
  const topic = topicBySlug.get(slug);
  if (!topic) notFound();

  const lesson = getTopicLesson(topic.slug);
  if (lesson) {
    const { default: Lesson } = await lesson.load();
    return <Shell><Lesson topic={topic} /></Shell>;
  }

  return <Shell>
    <div className={`lesson-page ${styles.page}`}>
      <section className={hero.hero} aria-labelledby="topic-placeholder-title">
        <div className={hero.wrap}>
          <TopicBreadcrumb topic={topic} />
          <div className={hero.layout}>
            <div className={hero.copy}>
              <span className={hero.eyebrow}>System Design Academy</span>
              <h1 id="topic-placeholder-title">Lesson page <em>coming soon</em></h1>
              <p>This topic page is being prepared. Lesson content will be added later.</p>
              <div className={hero.actions}>
                <Link href="/academy">Back to the Academy <NavSymbol name="arrow" /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </Shell>;
}
