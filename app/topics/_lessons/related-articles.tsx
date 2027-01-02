import Link from '@/components/navigation-link';
import type { TopicSlug } from '@/data/system-design-curriculum';
import styles from './lesson.module.css';

const articles: Partial<Record<TopicSlug, { title: string; href: string; note: string }[]>> = {
  'caching-fundamentals': [{title:'Why your cache stampede happened at 9:00 sharp',href:'/blog/cache-stampede',note:'Explore concurrent cache misses and approaches to controlling origin load.'}],
  'database-indexing': [{title:'Composite indexes: the column order actually matters',href:'/blog/composite-indexes',note:'Work through PostgreSQL queries and compare query plans.'}],
  'distributed-consensus': [{title:'Raft in 12 diagrams',href:'/blog/raft',note:'Follow an election, replication, a partition and recovery.'}],
  'distributed-transaction-patterns': [{title:'The transactional outbox, without the hand-waving',href:'/blog/transactional-outbox',note:'See how durable events bridge a database and a message broker.'}],
  'distributed-failure-handling': [{title:'Idempotency keys, explained with a payment retry',href:'/blog/idempotency-keys',note:'Explore a timeout and recovery of an uncertain payment.'}],
};
export default function RelatedArticles({ slug }: { slug: TopicSlug }) {
  const items = articles[slug];
  if (!items) return null;
  return <section className={styles.section} aria-labelledby="related-articles-heading"><h2 id="related-articles-heading">Related engineering articles</h2><ul>{items.map(item => <li key={item.href}><Link href={item.href}>{item.title}</Link> — {item.note}</li>)}</ul></section>;
}
