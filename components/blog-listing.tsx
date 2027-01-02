"use client";

import { HeroSocialLinks } from "@/components/hero-social-links";
import { site } from "@/data/site";
import Link from "@/components/navigation-link";
import { useEffect, useRef, useState } from "react";
import { ReelsShowcase } from "./reels-gallery";
import { HomeChatbot } from "./home-chatbot";
import { NavSymbol } from "./nav-symbol";
import hero from "./home-hero.module.css";
import styles from "./blog-listing.module.css";

const articles = [
  { id: "composite-indexes", category: "Databases", title: "Composite indexes: the column order actually matters", summary: "Reading EXPLAIN for the three queries every app runs.", date: "Dec 2, 2026", minutes: 16, preview: "For a query filtering on user_id and sorting by created_at, try an index on (user_id, created_at). Check the plan for an index scan and see whether PostgreSQL still needs a separate sort." },
  { id: "raft", category: "Distributed Systems", title: "Raft in 12 diagrams", summary: "Leader election, log replication and why terms exist.", date: "Nov 26, 2026", minutes: 18, preview: "Follow one log entry from the leader to the followers. In a three-node cluster, the leader can commit an entry from its current term once a second node has stored it." },
  { id: "cache-stampede", category: "Caching", title: "Why your cache stampede happened at 9:00 sharp", summary: "Synchronized TTLs, request coalescing and jitter.", date: "Nov 18, 2026", minutes: 14, preview: "When many keys expire together, requests that were cheap cache hits reach the database at once. Jitter spreads expirations over time. Request coalescing lets callers waiting for the same key share one refresh." },
  { id: "idempotency-keys", category: "Backend", title: "Idempotency keys, explained with a payment retry", summary: "Storage, expiry and the race nobody mentions.", date: "Nov 11, 2026", minutes: 14, preview: "A timeout can hide a successful payment. Reusing the same key on a retry lets the server recognize the operation. Reserving that key atomically keeps two simultaneous retries from starting two charges." },
];
const categories = ["All", ...new Set(articles.map(article => article.category))];
const guides = [
  ["Kafka partitions and consumer groups", "Apache Kafka", "https://kafka.apache.org/intro/"],
  ["Postgres isolation levels by example", "PostgreSQL", "https://www.postgresql.org/docs/current/transaction-iso.html"],
  ["Token bucket vs sliding window", "Redis", "https://redis.io/tutorials/howtos/ratelimiting/"],
  ["Reading a flame graph", "Brendan Gregg", "https://www.brendangregg.com/flamegraphs.html"],
];

function FeaturedStory() {
  return <Link href="/blog/transactional-outbox" className={styles.feature} aria-labelledby="featured-action featured-title">
    <div className={styles.flow} aria-hidden="true">
      <span><NavSymbol name="server"/>Order service</span><i>→</i><span><NavSymbol name="database"/>Orders + outbox</span>
      <span><NavSymbol name="layers"/>Kafka</span><i>←</i><span><NavSymbol name="network"/>Relay / CDC</span>
    </div>
    <div className={styles.featureCopy}>
      <span className={styles.label}>Featured · Architecture</span>
      <h2 id="featured-title">The transactional outbox, without the hand-waving</h2>
      <p>How to publish events after your database commits, and handle duplicates, ordering, and poison messages.</p>
      <div className={styles.meta}><small>{site.name} Editorial · 12 min read</small><span id="featured-action" className={styles.read}>Read article <NavSymbol name="arrow"/></span></div>
    </div>
  </Link>;
}

function ArticleVisual({ id }: { id: string }) {
  if (id === "raft") return <div className={styles.graph}>
    <b>Leader</b><div><span>Follower 1</span><span>Follower 2</span></div>
  </div>;
  if (id === "cache-stampede") return <div className={styles.chart}>
    {[16, 18, 23, 92, 87, 52, 31, 23, 19].map((height, i) => <i key={i} style={{height: height + "%"}}/>)}
  </div>;
  if (id === "composite-indexes") return <pre><b>SELECT</b> * <b>FROM</b> orders{"\n"}<b>WHERE</b> user_id = $1{"\n"}<b>ORDER BY</b> created_at DESC;</pre>;
  return <pre><b>POST</b> /payments{"\n"}Idempotency-Key: 7c1e…f2{"\n"}<em># retry → same response</em></pre>;
}

export default function BlogListing() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("Newest");
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let frame = 0;
    function openLinkedPreview() {
      const id = window.location.hash.slice(1);
      if (!articles.some(article => article.id === id)) return;
      setQuery("");
      setCategory("All");
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          const article = document.getElementById(id);
          const details = article?.querySelector("details");
          if (details) details.open = true;
          article?.scrollIntoView({ block: "start", behavior: "instant" });
        });
      });
    }
    frame = requestAnimationFrame(openLinkedPreview);
    window.addEventListener("hashchange", openLinkedPreview);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", openLinkedPreview); };
  }, []);
  const term = query.trim().toLowerCase();
  const filtered = articles.filter(article =>
    (category === "All" || article.category === category) &&
    [article.title, article.summary, article.category].join(" ").toLowerCase().includes(term)
  );
  if (sort === "Shortest read") filtered.sort((a, b) => a.minutes - b.minutes);

  return <div className={`journal-page ${styles.page}`}>
    <section className={hero.hero} aria-labelledby="journal-title"><div className={hero.wrap}>
      <nav className={styles.crumbs} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Blogs</span></nav>
      <div className={hero.layout}>
        <div className={hero.copy}><span className={hero.eyebrow}>The {site.name} Journal</span>
          <h1 id="journal-title">Engineering,<br/><em>explained properly.</em></h1>
          <p>Practical articles on databases, caching, distributed systems, and reliable APIs.</p>
          <div className={hero.actions}><a href="#latest">Browse the journal <NavSymbol name="arrow"/></a></div>
          <HeroSocialLinks/>
        </div>
        <FeaturedStory/>
      </div>
    </div></section>
    <section className={styles.library} aria-labelledby="latest">
      <div className={styles.libraryHead}>
        <h2 id="latest" tabIndex={-1}>Latest articles</h2>
        <p className={styles.count} role="status">{filtered.length} of {articles.length} articles</p>
      </div>
      <div className={styles.tools}>
        <label className={styles.search}><NavSymbol name="search"/><input type="search" ref={search} aria-label="Search latest articles" placeholder="Search latest articles" value={query} onChange={event => setQuery(event.target.value)}/></label>
        <label className={styles.sort}>Sort by<select value={sort} onChange={event => setSort(event.target.value)}><option>Newest</option><option>Shortest read</option></select></label>
      </div>
      <div className={styles.filters} role="group" aria-label="Filter articles by topic">{categories.map(tag =>
        <button key={tag} type="button" aria-pressed={category === tag} onClick={() => setCategory(tag)}>{tag}</button>
      )}{(query || category !== "All") && <button className={styles.clear} onClick={() => {
        setQuery("");
        setCategory("All");
        search.current?.focus({ preventScroll: true });
      }}>Clear filters</button>}</div>
      <div className={styles.layout}>
        <div>
          <div className={styles.grid}>{filtered.map(article =>
            <article className={styles.card} id={article.id} key={article.id}>
              <div className={styles.visual} aria-hidden="true"><ArticleVisual id={article.id}/></div>
              <span className={styles.label}>{article.category}</span><h3>{article.title}</h3><p>{article.summary}</p>
              <small>{article.date} · {article.minutes} min read</small>
              <details className={styles.preview}><summary aria-label={`Article preview for ${article.title}`}>Article preview</summary><p>{article.preview}</p></details>
              <Link className={styles.articleLink} href={`/blog/${article.id}`} aria-label={`Read ${article.title}`}>Read article <NavSymbol name="arrow"/></Link>
            </article>
          )}
          {!filtered.length && <div className={styles.empty}><p>No articles match those filters. Try another topic or clear your filters.</p></div>}
          </div>
        </div>
        <aside className={styles.guides} aria-labelledby="guide-title"><h3 id="guide-title">Popular technical guides</h3>
          {guides.map(([title, publisher, url]) => <a key={url} href={url}><span><strong>{title}</strong><small>{publisher}</small></span><span aria-hidden="true">↗</span></a>)}
        </aside>
      </div>
    </section>
    <ReelsShowcase variant="blog"/><HomeChatbot/>
  </div>;
}
