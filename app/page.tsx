import { StructuredData, pageMetadata } from "@/lib/seo";
import { site } from "@/data/site";
import { curriculumParts } from "@/data/system-design-curriculum";
import Image from "next/image";
import styles from "./home-sections.module.css";
import { NavSymbol } from "@/components/nav-symbol";
import categoryStyles from "./home-categories.module.css";
import HomeHero from "@/components/home-hero";
import Link from "@/components/navigation-link";
import { Shell } from "@/components/site";
import { HomeChatbot } from "@/components/home-chatbot";
import { ReelsShowcase } from "@/components/reels-gallery";

const categories = [
  ["System Design", "Scalability, availability and the trade-offs behind real production systems.", `${curriculumParts.reduce((total, part) => total + part.lessons.length, 0)} topics`, "network", "/academy#academy-curriculum", "Explore topics"],
  ["High-Level Design", "Components, data flow and capacity estimates for end-to-end products.", `${curriculumParts[3].lessons.length} topics`, "layers", "/academy#curriculum-part-4", "Explore HLD"],
  ["Low-Level Design", "Classes, interfaces, SOLID and the patterns that keep code changeable.", `${curriculumParts[2].lessons.length} topics`, "canvas", "/academy#curriculum-part-3", "Explore LLD"],
  ["Distributed Systems", "Consensus, replication, partitions and what happens when the network lies.", `${curriculumParts[4].lessons.length} topics`, "cluster", "/academy#curriculum-part-5", "Explore distributed systems"],
  ["Database Engineering", "Indexes, isolation levels, sharding and choosing the right store.", "Start with database architecture", "database", "/topics/database-architecture", "Open lesson"],
  ["Software Architecture", "Monoliths, microservices, hexagonal and event-driven styles.", "Start with application architecture", "blocks", "/topics/application-architecture", "Open lesson"],
  ["Backend Engineering", "APIs, auth, background jobs, observability and deployment.", "Start with API fundamentals", "server", "/topics/api-fundamentals", "Open lesson"],
] as const;
const designs = [
  ["BEGINNER", "URL Shortener", "Short-link creation, read-heavy caching, redirects and safe retries.", "IDs", "Cache", "Mappings"],
  ["ADVANCED", "WhatsApp Architecture", "Encrypted messages, delivery acknowledgements, retries and offline recipients.", "Messaging", "Delivery", "Queues"],
  ["INTERMEDIATE", "Instagram Architecture", "Feed generation, fan-out strategies, media storage and duplicate events.", "Feeds", "CDN", "Fan-out"],
  ["ADVANCED", "Netflix Architecture", "Streaming playback, adaptive bitrate, CDN caching and resilient recommendations.", "CDN", "Streaming"],
  ["INTERMEDIATE", "YouTube Architecture", "Upload, transcode and serve video with playback renditions and a CDN.", "Storage", "Workers"],
  ["ADVANCED", "Uber Architecture", "Location updates, nearby drivers, matching and trip state transitions.", "Geospatial", "Matching"],
];
const designLinks = ["/topics/design-a-url-shortener", "/topics/design-whatsapp", "/topics/design-instagram", "/topics/design-netflix", "/topics/design-youtube", "/topics/design-uber"] as const;
const designFlows = [
  ["Redirect", "Cache", "URL store"],
  ["Sender", "Queue", "Phone", "Web"],
  ["Publish", "Fan-out", "Feed A", "Feed B"],
  ["Origin", "Edge cache", "Player"],
  ["Upload", "Encode", "360p", "1080p"],
  ["Rider", "Geo index", "Match"],
] as const;
const companies = [
  ["Google", "google", "google_2702602.png", "Engineering interview guide"],
  ["Amazon", "amazon", "Amazon.png", "Engineering interview guide"],
  ["Flipkart", "flipkart", "flipkart.png", "Engineering interview guide"],
  ["Atlassian", "atlassian", "atlassian.png", "Engineering interview guide"],
];
const recent = [
  ["Idempotency keys, explained with a payment retry", "Backend · 14 min", "/blog/idempotency-keys"],
  ["Why your cache stampede happened at 9:00 sharp", "Caching · 14 min", "/blog/cache-stampede"],
  ["Raft in 12 diagrams", "Distributed · 18 min", "/blog/raft"],
  ["The transactional outbox, without the hand-waving", "Architecture · 8 min", "/blog/transactional-outbox"],
];
const paths = [
  { meta: "6 modules · 6 weeks", level: "ALL LEVELS", title: "System Design: Beginner to Advanced", copy: "From DNS and HTTP to multi-region active-active.", href: "/learning-paths/beginner-to-advanced", action: "Open learning path" },
  { meta: "6 modules · 4 weeks", level: "PREVIEW", title: "Distributed Systems Foundations", copy: "Reason about consistency, coordination, and failure in real systems.", href: "/learning-paths#distributed-systems-foundations", action: "View path preview" },
  { meta: "5 modules · 3 weeks", level: "PREVIEW", title: "Interview Ready: System Design", copy: "Practice turning open-ended prompts into clear, defensible designs.", href: "/learning-paths#interview-ready-system-design", action: "View path preview" },
];

function SectionTitle({ eyebrow, title, href, label }: { eyebrow: string; title: string; href?: string; label?: string }) {
  return <div className="home-section-title">
    <div><span className={categoryStyles.eyebrow}>{eyebrow}</span><h2>{title}</h2></div>
    {href && <Link href={href} className={categoryStyles.browse}>{label}<NavSymbol name="arrow"/></Link>}
  </div>;
}

function FlowDiagram({ nodes }: { nodes: readonly [string, string, string, string?] }) {
  const fork = Boolean(nodes[3]);
  const points = [[48, 62], [167, 62], [286, fork ? 33 : 62], [286, 91]];
  return <svg className={styles.flow} viewBox="0 0 334 124" role="img" aria-label={`${nodes[0]} to ${nodes[1]} to ${nodes.slice(2).join(" and ")}`}>
    <g fill="none" stroke="#8288cd" strokeWidth="1.6">
      <path d="M85 62h44m-5-4 5 4-5 4"/>
      {fork
        ? <path d="M205 62h16q6 0 6-6V39q0-6 6-6h15m-5-4 5 4-5 4M221 62q6 0 6 6v17q0 6 6 6h15m-5-4 5 4-5 4"/>
        : <path d="M205 62h43m-5-4 5 4-5 4"/>}
    </g>
    {nodes.map((name, i) => <g key={name} transform={`translate(${points[i][0]} ${points[i][1]})`}>
      <rect x="-37" y="-15" width="74" height="30" rx="7" fill={i === 1 ? "#2c244b" : "#131d35"} stroke={i === 1 ? "#a493ee" : "#557793"}/>
      <text textAnchor="middle" y="4" fill={i === 1 ? "#e4d9ff" : "#b7dcf2"}>{name}</text>
    </g>)}
  </svg>;
}

export const metadata = pageMetadata({title:"System Design Interview Preparation & Architecture Lessons",description:"Learn system design and software architecture with interactive lessons, real-world case studies, and interview preparation.",path:"/"});
export default function Home(){return <Shell><StructuredData data={{"@context":"https://schema.org","@type":"WebSite",name:site.name,url:site.origin}}/><div className="home-page">
  <HomeHero/>
  <section className={`home-section ${categoryStyles.section}`} aria-labelledby="categories-title">
    <div className="home-wrap">
      <div className="home-section-title">
        <div>
          <span className={categoryStyles.eyebrow}>Learning categories</span>
          <h2 id="categories-title">Seven disciplines. One map.</h2>
        </div>
        <Link className={categoryStyles.browse} href="/academy">Browse all topics <NavSymbol name="arrow"/></Link>
      </div>
      <div className={categoryStyles.grid}>
        {categories.map(([title, copy, count, icon, href, action]) => (
          <Link key={title} href={href} className={categoryStyles.card}>
            <span className={categoryStyles.icon}><NavSymbol name={icon}/></span>
            <h3>{title}</h3>
            <p>{copy}</p>
            <div className={categoryStyles.meta}>
              <small>{count}</small>
              <span>{action} <NavSymbol name="arrow"/></span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  </section>
  <section className="home-section"><div className="home-wrap">
    <SectionTitle eyebrow={`How ${site.name} works`} title="Learn it. Build it. Master it."/>
    <div className={styles.grid}>
      <article className={styles.lesson}>
        <span className={styles.label}>01 — Learn</span><h3>Read with diagrams, not walls of text</h3>
        <div className={styles.example}><pre><small>{"// consistent-hashing.md"}</small>{'\nhash("user:4812") → 0x9F3A\nring lookup → node-C'}</pre></div>
        <ul><li>Technical articles</li><li>Visual explanations</li><li>Architecture diagrams</li></ul>
      </article>
      <article className={styles.lesson}>
        <span className={styles.label}>02 — Build</span><h3>Drag services onto a live canvas</h3>
        <div className={styles.example}><FlowDiagram nodes={["Client", "API", "Redis"]}/></div>
        <ul><li>Interactive architecture editor</li><li>LLD playground</li><li>Hands-on engineering challenges</li></ul>
      </article>
      <article className={styles.lesson}>
        <span className={styles.label}>03 — Master</span><h3>Prove it under interview pressure</h3>
        <div className={styles.example}><div className={styles.answer}><strong>✓ B</strong>Write-through updates the cache along the write path.</div><div className={styles.answer}><span>C</span>Write-back is always safer.</div></div>
        <ul><li>Dynamic quizzes</li><li>Interview preparation</li><li>ORB AI explanations</li></ul>
      </article>
    </div>
  </div></section>
  <section className="home-section"><div className="home-wrap">
    <SectionTitle eyebrow="Featured system designs" title="How the products you use are built" href="/academy" label="Browse the academy"/>
    <div className={styles.grid}>{designs.map(([level, title, copy, ...tags], i) => (
      <article className={styles.card} key={title} id={title.toLowerCase().replaceAll(" ", "-")}>
        <div className={styles.meta}><span className={styles.badge} data-level={level}>{level}</span><small>Case study</small></div>
        <div className={styles.diagram}><FlowDiagram nodes={designFlows[i]}/></div>
        <h3>{title}</h3><p>{copy}</p>
        <div className={styles.tags}>{tags.map(tag => <span key={tag}>{tag}</span>)}</div>
        <Link className={styles.cardLink} href={designLinks[i]}>Open case study <NavSymbol name="arrow"/></Link>
      </article>
    ))}</div>
  </div></section>
  <section className="home-section"><div className={`home-wrap ${styles.orbLayout}`}>
    <div className={styles.orbCopy}>
      <SectionTitle eyebrow="ORB — your engineering mentor" title="Ask about the diagram you're looking at."/>
      <p>Ask why a component exists, what breaks when it fails, or turn a section into a quiz.</p>
      <HomeChatbot homepage/>
    </div>
    <figure className={styles.conversation}>
      <figcaption><span className={styles.orbIcon}/>ORB <small>URL Shortener · Caching layer</small></figcaption>
      <blockquote>Why do we need Redis in this architecture?</blockquote>
      <div className={styles.reply}><span className={styles.orbIcon}/><p>Redis caches the destination for frequently used short links. On a cache miss, the redirect service looks it up in Postgres.</p></div>
      <div className={styles.diagram}><FlowDiagram nodes={["Redirect", "Redis", "Postgres"]}/></div>
    </figure>
  </div></section>
  <section id="playground" className="home-section"><div className="home-wrap">
    <SectionTitle eyebrow="Architecture playground" title="Design a system on the canvas." href="/playground" label="Open the playground"/>
    <figure className={styles.editor}>
      <figcaption><span><NavSymbol name="canvas"/>Notification system</span><small>Canvas preview</small></figcaption>
      <div className={styles.editorBody}>
        <div className={styles.palette}><span className={styles.label}>Components</span>{["API Gateway","Kafka topic","Worker pool","Redis"].map((name,i) => <span key={name}><NavSymbol name={i === 3 ? "database" : i === 1 ? "layers" : "server"}/>{name}</span>)}</div>
        <div className={styles.canvas}><FlowDiagram nodes={["Notify API","Kafka","Push","Email"]}/></div>
      </div>
    </figure>
  </div></section>
  <section className="home-section" aria-label="Explore engineering resources"><div className="home-wrap">
    <div className={styles.grid}>
      <div id="companies" className={styles.directory}>
        <h2>Company interview prep</h2>
        <ul>{companies.map(([name,id,file,meta]) => <li key={id}><Link href={`/companies/${id}`}><span className={styles.companyLogo}><Image src={`/logo/${file}`} alt="" width={24} height={24}/></span><span><b>{name}</b><small>{meta}</small></span></Link></li>)}</ul>
        <Link className={styles.textLink} href="/companies">All companies <NavSymbol name="arrow"/></Link>
      </div>
      <div className={styles.directory}>
        <h2>Recently published</h2>
        <ul>{recent.map(([title,meta,href]) => <li key={title}><Link href={href}><span><b>{title}</b><small>{meta} · Full article</small></span></Link></li>)}</ul>
        <Link className={styles.textLink} href="/blog">Browse the journal <NavSymbol name="arrow"/></Link>
      </div>
    </div>
  </div></section>
  <section className="home-section"><div className="home-wrap">
    <SectionTitle eyebrow="Learning paths" title="Follow a route, not a reading list." href="/learning-paths" label="Browse learning paths"/>
    <div className={styles.grid}>{paths.map(({meta,level,title,copy,href,action}) => (
      <article className={styles.card} key={title}>
        <h3>{title}</h3>
        <p>{copy}</p>
        <div className={styles.pathMeta}><small>{meta}</small><span className={styles.badge} data-level={level}>{level}</span></div>
        <Link href={href} className={styles.cardLink}>{action} <NavSymbol name="arrow"/></Link>
      </article>
    ))}</div>
  </div></section>
  <section className="home-section"><div className="home-wrap">
    <SectionTitle eyebrow="Latest articles" title="From the engineering journal" href="/blog" label="Browse the journal"/>
    <div className={styles.grid}>
      <article className={styles.card}><div className={styles.diagram}><FlowDiagram nodes={["Writer","Outbox","Relay"]}/></div><span className={styles.label}>Architecture</span><h3>The transactional outbox, without the hand-waving</h3><p>How to publish events exactly when your database commits — and the edge cases that bite.</p><small>Oct 14, 2025 · 8 min read</small><Link className={styles.cardLink} href="/blog/transactional-outbox">Read article <NavSymbol name="arrow"/></Link></article>
      <article className={styles.card}><div className={styles.diagram}><pre><b>SELECT</b> * <b>FROM</b> orders{"\n"}<b>WHERE</b> user_id = $1{"\n"}<b>ORDER BY</b> created_at <b>DESC</b></pre></div><span className={styles.label}>Databases</span><h3>Composite indexes: the column order actually matters</h3><p>Reading EXPLAIN output for the three queries every app runs.</p><small>Dec 2, 2026 · 16 min read</small><Link className={styles.cardLink} href="/blog/composite-indexes">Read article <NavSymbol name="arrow"/></Link></article>
      <article className={styles.card}><div className={styles.diagram}><FlowDiagram nodes={["Client","Leader","Replica A","Replica B"]}/></div><span className={styles.label}>Distributed systems</span><h3>Raft in 12 diagrams</h3><p>Leader election, log replication and why terms exist.</p><small>Nov 26, 2026 · 18 min read</small><Link className={styles.cardLink} href="/blog/raft">Read article <NavSymbol name="arrow"/></Link></article>
    </div>
  </div></section>
  <ReelsShowcase variant="home"/>
</div></Shell>}
