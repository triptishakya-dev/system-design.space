import { pageMetadata, ArticleData, BreadcrumbData } from "@/lib/seo";
import ArticleContents from '../_components/article-contents';
import BlogExercise from '../_components/blog-exercise';
import { HeroSocialLinks } from "@/components/hero-social-links";
import { site } from "@/data/site";
import type { Metadata } from "next";
import Link from "@/components/navigation-link";
import journal from "@/components/blog-listing.module.css";
import hero from "@/components/home-hero.module.css";
import { HomeChatbot, OrbPrompt } from "@/components/home-chatbot";
import { NavSymbol } from "@/components/nav-symbol";
import { Shell } from "@/components/site";
import { CopyArticleLink } from "./copy-article-link";
import styles from "./article.module.css";
import { Flow } from "../_components/article-layout";

export const metadata: Metadata = pageMetadata({title:"The transactional outbox, without the hand-waving",description:"Learn how the transactional outbox handles database and broker writes, duplicate delivery, ordering, and recovery.",path:"/blog/transactional-outbox",type:"article"});

const sections = [
  ["problem", "The problem"], ["pattern", "The pattern"], ["delivery", "Delivery and duplicates"], ["relay", "Polling vs CDC"],
  ["edges", "Edge cases"], ["exercise", "Interactive journey"], ["takeaways", "Takeaways"], ["sources", "Sources"],
] as const;

function OutboxDiagram() {
  return <figure className={styles.diagram}>
    <figcaption>The transactional outbox flow</figcaption>
    <ol className={styles.flow}>
      <li><NavSymbol name="server"/><strong>Application</strong><small>Confirm an order</small></li>
      <li className={styles.transaction}><NavSymbol name="database"/><strong>Database transaction</strong>
        <div><code>orders</code><code>outbox_events</code></div><small>Commit together</small>
      </li>
      <li><NavSymbol name="network"/><strong>Relay</strong><small>Read committed events</small></li>
      <li><NavSymbol name="layers"/><strong>Message broker</strong><small>Receive published events</small></li>
    </ol>
    <OrbPrompt prompt="Walk me through the transactional outbox diagram. Which writes commit together, when does the relay publish, and why might the broker receive the same event twice?">Explain this diagram</OrbPrompt>
  </figure>;
}

export default function Article() {
  return <Shell><ArticleData title="The transactional outbox, without the hand-waving" description="Commit business changes and events together, then deliver them asynchronously." path="/blog/transactional-outbox"/><BreadcrumbData items={[{name:"Home",path:"/"},{name:"Journal",path:"/blog"},{name:"Transactional outbox",path:"/blog/transactional-outbox"}]}/><div className={`journal-page ${journal.page}`}><HomeChatbot>
    <section className={hero.hero} aria-labelledby="article-title">
      <div className={hero.wrap}>
        <nav className={journal.crumbs} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/blog">Journal</Link><span aria-hidden="true">/</span><span aria-current="page">Transactional outbox</span></nav>
        <div className={hero.layout}>
          <div className={hero.copy}>
            <span className={hero.eyebrow}>Architecture</span>
            <h1 id="article-title">The transactional outbox, <em>without the hand-waving</em></h1>
            <p>Commit business changes and events together, then deliver them asynchronously with a relay that expects the real world.</p>
            <div className={styles.byline}><Link href="/editorial">{site.name} Editorial</Link> <span>·</span> 12 min read <span>·</span> <time dateTime="2025-10-14">Oct 14, 2025</time></div>
            <CopyArticleLink/>
            <HeroSocialLinks/>
          </div>
          <OutboxDiagram/>
        </div>
      </div>
    </section>

    <div className={styles.layout}>
      <ArticleContents sections={sections}/>
      <article className={styles.prose} aria-labelledby="article-title">
        <div>
          <p>Your service writes an order to a database and publishes an event to a message broker. Two systems, two writes. What happens when only one succeeds?</p>
          <div className={styles.callout}><strong>The short version</strong><p>Write the business change and its event in the same database transaction. A separate relay publishes those durable events to the broker.</p></div>
        </div>
        <section id="problem" tabIndex={-1}><h2>The problem with two writes</h2>
          <p>Imagine the order write succeeds, but the process crashes before publishing the event. Your database says the order exists. Downstream consumers never hear about it.</p>
          <p>Reverse the order and the broker can receive an event for a transaction that later rolls back. The dual-write problem is a small gap with large consequences.</p>
          <ol className={styles.failure} aria-label="Failure sequence"><li>Order committed</li><li>Process crashed</li><li>Event never sent</li></ol>
        </section>
        <section id="pattern" tabIndex={-1}><h2>The pattern</h2>
          <p>Store an outbox row in the same transaction as the business change. Because both records share one database transaction, they either commit together or roll back together.</p>
          <p>The example assumes an <code>orders</code> table and an <code>outbox_events</code> table in the same transactional database.</p>
          <pre tabIndex={0} aria-label="SQL example of a transactional outbox"><code>{`BEGIN TRANSACTION;
  INSERT INTO orders (id, status)
  VALUES ('ord_42', 'confirmed');

  INSERT INTO outbox_events (id, type, payload)
  VALUES ('evt_91', 'OrderConfirmed', '{"order_id":"ord_42"}');
COMMIT;`}</code></pre>
          <p>A relay process reads pending rows, publishes them, and marks them delivered. Consumers should be idempotent because delivery is typically at least once.</p>
        </section>
        <section id="delivery" tabIndex={-1}><h2>Delivery, duplicates and consumer identity</h2>
          <p>Give every event a stable, unique event ID and include its aggregate ID, event type, payload and a creation or aggregate sequence. After the transaction commits, the relay reads the row and publishes it. Only after a successful broker acknowledgment should it record delivery or advance its checkpoint. This is asynchronous: the database can be ahead of the broker while the relay is delayed. <a href="https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html">AWS describes this dual-write boundary and the need to handle duplicates</a>.</p>
          <Flow title="The duplicate-delivery window" steps={["Commit order and event", "Relay publishes event", "Crash before checkpoint", "Retry same event ID"]}/><h3>A crash after publication</h3><p>Suppose event <code>evt_91</code> reaches the broker, but the relay crashes before recording the acknowledgment. On restart, the relay cannot safely assume delivery was recorded, so it retries the same event ID. The consumer may see two copies. Durable retries can provide at-least-once delivery under the broker and relay’s stated durability assumptions; they do not guarantee a global exactly-once side effect.</p>
          <h3>Make the consumer resilient</h3><p>For a database-local effect, insert the event ID into a table with a unique constraint and apply the business update in the same consumer transaction. If the insert conflicts, skip the already processed event. A crash rolls both changes back or commits both. For a payment or other external effect, use that provider’s idempotency contract and reconcile uncertain outcomes; a local deduplication row alone cannot atomically commit a remote charge.</p>
        </section>
        <section id="relay" tabIndex={-1}><h2>Polling vs change data capture</h2>
          <div className={styles.pair}>
            <div><h3>Polling publisher</h3><p>Simple to operate. The relay periodically queries for unpublished rows. Tune the interval to balance latency and database load.</p></div>
            <div><h3>Change data capture</h3><p>Reads the database log as changes happen. Lower polling overhead, with more infrastructure and operational complexity.</p></div>
          </div>
        </section>
        <section id="edges" tabIndex={-1}><h2>Edge cases that bite</h2>
          <h3>Ordering</h3><p>Concurrent relays can publish related events out of order. If an order needs ordered events, assign an aggregate sequence, serialize publishing for that aggregate, route it consistently to an ordered broker partition, and make consumer retry and gap handling preserve the same order. A partition key alone cannot repair events already published out of order. Polling with <code>SKIP LOCKED</code> distributes work but does not by itself guarantee global or per-aggregate order.</p>
          <h3>Poison messages</h3><p>A message that always fails can block progress. Use bounded retries, alerting, and a dead-letter path for inspection.</p>
          <h3>Lag and recovery</h3><p>Track oldest pending event age, publish and acknowledgment failures, retry counts, CDC lag, and consumer lag. Alert on sustained growth, protect the database with bounded batches and backoff, and rehearse broker outages and relay restarts. Record enough context to replay poison events safely without losing ordering requirements.</p>
          <h3>A safe replay boundary</h3><p>For example, if an inventory consumer receives <code>evt_91</code> twice, a processed-event table and the inventory adjustment must commit together. If the first transaction rolls back, the event remains eligible for retry. If it commits and the acknowledgment is lost, the unique event ID makes the second delivery a no-op. This assumes the adjustment and deduplication record share the same database transaction.</p>
          <h3>Cleanup</h3><p>Outbox tables grow continuously. Define retention rules and keep enough history to investigate delivery issues.</p>
        </section>
        <BlogExercise topic="outbox"/>
        <section id="takeaways" tabIndex={-1} className={styles.takeaways}><h2>Keep the write atomic.</h2>
          <ul><li>Save the business record and event in one database transaction.</li><li>Expect duplicate delivery and make consumers idempotent.</li><li>Choose a relay strategy that matches your latency and operational needs.</li><li>Track lag, retries, and dead-lettered events.</li></ul>
        </section>
        <section id="sources" tabIndex={-1}><h2>Sources and further reading</h2><ul>
          <li><a href="https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html">AWS: Transactional outbox pattern</a> — dual writes, ordering, polling and CDC.</li>
          <li><a href="https://www.postgresql.org/docs/18/sql-select.html">PostgreSQL: SELECT locking clauses</a> — row locks and the limits of <code>SKIP LOCKED</code>.</li>
          <li><a href="https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/">AWS Builders’ Library: Making retries safe with idempotent APIs</a> — request identity and retry contracts.</li>
        </ul></section>
        <nav className={styles.related} aria-label="Related reading">
          <Link href="/blog/idempotency-keys">Idempotency keys, explained with a payment retry <NavSymbol name="arrow"/></Link>
          <Link href="/topics/distributed-transaction-patterns">Distributed transaction patterns <NavSymbol name="arrow"/></Link>
          <Link href="/blog">Browse all articles <NavSymbol name="arrow"/></Link>
        </nav>
      </article>
    </div>
  </HomeChatbot></div></Shell>;
}
