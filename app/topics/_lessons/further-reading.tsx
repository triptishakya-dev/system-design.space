import type { TopicSlug } from '@/data/system-design-curriculum';
import styles from './further-reading.module.css';

const sources: Partial<Record<TopicSlug, { title: string; href: string }[]>> = {
  'clean-architecture': [
    {title:'Robert C. Martin: The Clean Architecture',href:'https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html'},
  ],
  'eventual-consistency-in-practice': [
    {title:'Werner Vogels: Eventually Consistent — Revisited',href:'https://www.allthingsdistributed.com/2008/12/eventually_consistent.html'},
  ],
  'distributed-id-generation': [
    {title:'Twitter: Snowflake archive',href:'https://github.com/twitter-archive/snowflake'},
    {title:'Distributed ID generation and clock failure',href:'https://pratyusv.github.io/blog/2026/distributed-id-generation/'},
  ],
  'database-indexing': [
    {title:'PostgreSQL: Introduction to indexes',href:'https://www.postgresql.org/docs/current/indexes-intro.html'},
  ],
  'distributed-coordination': [
    {title:'Martin Kleppmann: How to do distributed locking',href:'https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html'},
  ],
  'message-delivery-guarantees': [
    {title:'Confluent: Kafka message delivery guarantees',href:'https://docs.confluent.io/kafka/design/delivery-semantics.html'},
  ],
  'design-youtube': [
    {title:'Amazon S3: Multipart uploads',href:'https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html'},
  ],
  'agentic-system-architecture': [
    {title:'Microsoft: Building an agent on Azure',href:'https://learn.microsoft.com/en-us/startups/build/ai/agents/build-agent'},
  ],
  'real-time-systems': [
    {title:'MDN: WebSocket API',href:'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API'},
    {title:'MDN: Server-sent events',href:'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events'},
    {title:'MDN: WebRTC API',href:'https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API'},
  ],
  'container-architecture': [
    {title:'Docker: Docker overview',href:'https://docs.docker.com/get-started/docker-overview/'},
    {title:'Kubernetes: Overview',href:'https://kubernetes.io/docs/concepts/overview/'},
  ],
  'design-a-rate-limiter': [
    {title:'Redis: Scripting with Lua',href:'https://redis.io/docs/latest/develop/programmability/eval-intro/'},
    {title:'Redis: Replication',href:'https://redis.io/docs/latest/operate/oss_and_stack/management/replication/'},
  ],
};
export function hasFurtherReading(slug: TopicSlug) { return Boolean(sources[slug]); }
export default function FurtherReading({slug}:{slug:TopicSlug}) {
  const items=sources[slug];
  if (!items) return null;
  return <section id="further-reading" className={styles.sources} aria-labelledby="further-reading-heading"><h2 id="further-reading-heading">Sources and further reading</h2><ul>{items.map(item=><li key={item.href}><a href={item.href}>{item.title}</a></li>)}</ul></section>;
}
