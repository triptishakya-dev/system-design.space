import { pageMetadata, BreadcrumbData } from "@/lib/seo";
import { HeroSocialLinks } from "@/components/hero-social-links";
import { site } from "@/data/site";
import type { Metadata } from "next";
import Link from "@/components/navigation-link";
import { notFound } from "next/navigation";
import hero from "@/components/home-hero.module.css";
import { HomeChatbot } from "@/components/home-chatbot";
import { NavSymbol } from "@/components/nav-symbol";
import { Shell } from "@/components/site";
import paths from "../paths.module.css";
import styles from "./detail.module.css";

const slug = "beginner-to-advanced";
const title = "Beginner to Advanced System Design";
export const metadata: Metadata = pageMetadata({title:'Beginner to Advanced System Design',description:'Follow a self-paced system design learning path covering networking, traffic, data, scalability and reliability.',path:'/learning-paths/beginner-to-advanced'});
export function generateStaticParams() { return [{ slug }]; }

type CurriculumModule = {
  category: string;
  title: string;
  summary: string;
  minutes: number;
  unit: "topics" | "case studies";
  lessons: { title: string; href: string }[];
};

const modules: CurriculumModule[] = [
  { category: "Foundations", title: "Start with the request", summary: "Networking, DNS, HTTP, and the path from client to server.", minutes: 20, unit: "topics", lessons: [
    {title:"Introduction to system design",href:"/topics/introduction-to-system-design"}, {title:"How the internet works",href:"/topics/how-the-internet-works"}, {title:"Client-server architecture",href:"/topics/client-server-architecture"}, {title:"DNS architecture",href:"/topics/dns-architecture"},
  ]},
  { category: "Traffic & compute", title: "One server is never enough", summary: "Load balancing, health checks, and horizontal scale.", minutes: 25, unit: "topics", lessons: [
    {title:"Load balancing",href:"/topics/load-balancing"}, {title:"Scalability fundamentals",href:"/topics/scalability-fundamentals"}, {title:"Reverse proxies",href:"/topics/reverse-proxies"}, {title:"API gateways",href:"/topics/api-gateways"}, {title:"High availability",href:"/topics/high-availability"},
  ]},
  { category: "Performance", title: "Keep the hot path fast", summary: "Caching, CDNs, and making repeated reads inexpensive.", minutes: 30, unit: "topics", lessons: [
    {title:"Performance fundamentals",href:"/topics/performance-fundamentals"}, {title:"Caching fundamentals",href:"/topics/caching-fundamentals"}, {title:"Redis architecture",href:"/topics/redis-architecture"}, {title:"CDN architecture",href:"/topics/cdn-architecture"},
  ]},
  { category: "Data at scale", title: "Store data with intent", summary: "Indexes, replication, partitioning, and data choices.", minutes: 35, unit: "topics", lessons: [
    {title:"Database fundamentals",href:"/topics/database-fundamentals"}, {title:"Database indexing",href:"/topics/database-indexing"}, {title:"Database replication",href:"/topics/database-replication"}, {title:"Database partitioning",href:"/topics/database-partitioning"}, {title:"Database transactions",href:"/topics/database-transactions"}, {title:"Object storage",href:"/topics/object-storage"},
  ]},
  { category: "Distributed systems", title: "Expect partial failure", summary: "Queues, retries, consistency, and graceful recovery.", minutes: 40, unit: "topics", lessons: [
    {title:"Distributed systems fundamentals",href:"/topics/distributed-systems-fundamentals"}, {title:"Message queues",href:"/topics/message-queues"}, {title:"Message delivery guarantees",href:"/topics/message-delivery-guarantees"}, {title:"Data consistency",href:"/topics/data-consistency"}, {title:"Fault tolerance",href:"/topics/fault-tolerance"}, {title:"Distributed consensus",href:"/topics/distributed-consensus"}, {title:"Distributed failure handling",href:"/topics/distributed-failure-handling"},
  ]},
  { category: "Capstone", title: "Bring it all together", summary: "Design a complete system and explain its trade-offs.", minutes: 45, unit: "case studies", lessons: [
    {title:"Design a URL shortener",href:"/topics/design-a-url-shortener"}, {title:"Design a notification system",href:"/topics/design-a-notification-system"}, {title:"Design a payment gateway",href:"/topics/design-a-payment-gateway"},
  ]},
];
const topicCount = modules.filter(module => module.unit === "topics").reduce((sum, module) => sum + module.lessons.length, 0);
const caseStudyCount = modules.filter(module => module.unit === "case studies").reduce((sum, module) => sum + module.lessons.length, 0);

const stages = [
  ["network", "Request", "Networking"],
  ["server", "Traffic", "Load balancing"],
  ["database", "Data", "Storage"],
  ["layers", "Scale", "Architecture"],
] as const;
const outcomes = [
  ["Trace a request", "Understand the journey from client to database."],
  ["Design for growth", "Know where to add capacity as demand rises."],
  ["Reason about failure", "Build around timeouts, retries, and partial outages."],
];

export default async function PathDetail({ params }: { params: Promise<{ slug: string }> }) {
  if ((await params).slug !== slug) notFound();

  return <Shell><BreadcrumbData items={[{name:"Home",path:"/"},{name:"Learning paths",path:"/learning-paths"},{name:"Beginner to Advanced",path:"/learning-paths/beginner-to-advanced"}]}/>
    <div className={`learning-paths-page ${paths.page}`}>
      <section className={hero.hero} aria-labelledby="path-title">
        <div className={hero.wrap}>
          <nav className={`${paths.crumbs} ${styles.crumbs}`} aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span>
            <Link href="/learning-paths">Learning paths</Link><span aria-hidden="true">/</span>
            <span aria-current="page">Beginner to Advanced</span>
          </nav>
          <div className={hero.layout}>
            <div className={hero.copy}>
              <span className={hero.eyebrow}>Self-paced learning path</span>
              <h1 id="path-title">Beginner to Advanced <em>System Design</em></h1>
              <p>Build a working mental model of how modern software systems are designed. Start with the request, follow the data, and learn how to handle growth and failure.</p>
              <div className={styles.facts}>{modules.length} modules · About 6 weeks</div>
              <small className={styles.byline}>{site.name} Editorial · Updated October 2025</small>
              <HeroSocialLinks/>
            </div>
            <ol className={`${paths.steps} ${styles.route}`} aria-label="Your route through the system">
              {stages.map(([icon, name, subject]) => <li key={name}>
                <span className={paths.node}><NavSymbol name={icon}/></span>
                <div><strong>{name}</strong><small>{subject}</small></div>
              </li>)}
            </ol>
          </div>
        </div>
      </section>

      <div className={`${paths.section} ${styles.layout}`}>
        <aside className={styles.summary} aria-label="Path summary">
          <span className={paths.label}>Your learning route</span>
          <h2>{title}</h2>
          <p>{modules.length} modules · About 6 weeks</p>
          <div className={hero.actions}><a href="#modules">View modules <NavSymbol name="arrow"/></a></div>
        </aside>
        <div className={styles.syllabus}>
          <section aria-labelledby="outcomes">
            <h2 id="outcomes">What you’ll learn</h2>
            <p>By the end, you’ll be able to break a system into its core components, reason about bottlenecks, and explain the trade-offs behind an architecture.</p>
            <ul className={styles.outcomes}>{outcomes.map(([name, copy]) => <li key={name}>
              <h3>{name}</h3><p>{copy}</p>
            </li>)}</ul>
          </section>
          <section aria-labelledby="how-to-use-path">
            <h2 id="how-to-use-path">Prerequisites and how to practice</h2>
            <p>Familiarity with a programming language, basic HTTP requests, and a database-backed application will help. If those are new, start with the foundations links and revisit unfamiliar terms as you go; no particular cloud provider is required.</p>
            <p>Work through each module in order. After a lesson, explain one request flow and one trade-off in your own words, then try the interactive exercise. For a case study, state assumptions, sketch the main components, estimate one bottleneck, and discuss a failure before comparing the example. The suggested times are for an initial review; practice and depth vary by learner.</p>
          </section>
          <section aria-labelledby="modules">
            <h2 id="modules" className={styles.target} tabIndex={-1}>Modules</h2>
            <p>{modules.length} modules · {topicCount} topics · {caseStudyCount} case studies</p>
            <ol className={styles.modules}>{modules.map((module, index) => <li key={module.title}>
              <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <span className={paths.label}>{module.category}</span>
                <h3>{module.title}</h3>
                <p>{module.summary}</p>
                <div className={styles.facts}>{module.lessons.length} {module.unit} · About {module.minutes} min for an initial review</div>
                <ul className={styles.lessonLinks}>{module.lessons.map(lesson => <li key={lesson.href}><Link className={paths.pathLink} href={lesson.href}>{lesson.title} <NavSymbol name="arrow"/></Link></li>)}</ul>
              </div>
            </li>)}</ol>
          </section>
        </div>
      </div>

      <section className={paths.band} aria-labelledby="related-title">
        <div className={paths.section}>
          <h2 id="related-title">Keep exploring</h2>
          <div className={hero.actions}>
            <Link href="/academy">Browse the academy <NavSymbol name="arrow"/></Link>
            <Link href="/learning-paths">Back to learning paths <NavSymbol name="arrow"/></Link>
          </div>
        </div>
      </section>
      <HomeChatbot/>
    </div>
  </Shell>;
}
