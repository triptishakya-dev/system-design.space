import { pageMetadata } from "@/lib/seo";
import { HeroSocialLinks } from "@/components/hero-social-links";
import type { Metadata } from "next";
import Link from "@/components/navigation-link";
import hero from "@/components/home-hero.module.css";
import { HomeChatbot } from "@/components/home-chatbot";
import { NavSymbol } from "@/components/nav-symbol";
import { Shell } from "@/components/site";
import styles from "./paths.module.css";

export const metadata: Metadata = pageMetadata({title:'System Design Learning Paths',description:'Explore structured learning paths for system design, distributed systems and engineering interview preparation.',path:'/learning-paths'});

const paths = [
  {
    id: "beginner-to-advanced",
    title: "Beginner to Advanced System Design",
    description: "Build a practical foundation, then learn the patterns that shape large systems.",
    modules: 6, weeks: 6, icon: "layers", href: "/learning-paths/beginner-to-advanced",
  },
  {
    id: "distributed-systems-foundations",
    title: "Distributed Systems Foundations",
    description: "Reason about consistency, coordination, and failure in real systems.",
    modules: 6, weeks: 4, icon: "cluster", href: null,
  },
  {
    id: "interview-ready-system-design",
    title: "Interview Ready: System Design",
    description: "Practice turning open-ended prompts into clear, defensible designs.",
    modules: 5, weeks: 3, icon: "canvas", href: null,
  },
] as const;

const steps = [
  ["book", "Start with the basics"],
  ["network", "Build a mental model"],
  ["code", "Put it into practice"],
] as const;

const benefits = [
  ["A clear sequence", "Build on what you already know, one connected idea at a time."],
  ["Real understanding", "Learn the trade-offs behind patterns, not just the names."],
  ["Progress you can see", "Keep your bearings as you move from basics to confident practice."],
];

export default function LearningPathsPage() {
  return <Shell>
    <div className={`learning-paths-page ${styles.page}`}>
      <section className={hero.hero} aria-labelledby="paths-title">
        <div className={hero.wrap}>
          <nav className={styles.crumbs} aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Learning paths</span>
          </nav>
          <div className={hero.layout}>
            <div className={hero.copy}>
              <span className={hero.eyebrow}>Learn with direction</span>
              <h1 id="paths-title">Learning <em>paths</em></h1>
              <p>Curated routes through the ideas that matter. Each path connects concepts in a useful order, with room to explore at your own pace.</p>
              <HeroSocialLinks/>
            </div>
            <ol className={styles.steps} aria-label="How a learning path works">
              {steps.map(([icon, label]) => <li key={label}>
                <span className={styles.node}><NavSymbol name={icon}/></span>{label}
              </li>)}
            </ol>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="catalog-title">
        <h2 id="catalog-title">Choose your learning path</h2>
        <p>Pick the outcome that sounds like you. You can always change direction.</p>
        <div className={styles.grid}>
          {paths.map(path => <article key={path.title} id={path.id} className={styles.card}>
            <div className={styles.cardHead}>
              <span className={styles.icon}><NavSymbol name={path.icon}/></span>
              <span className={styles.status}>{path.href ? "Self-paced" : "Preview"}</span>
            </div>
            <h3>{path.title}</h3>
            <p>{path.description}</p>
            <div className={styles.meta}>{path.modules} modules · ~{path.weeks} weeks</div>
            {path.href && <Link className={styles.pathLink} href={path.href} aria-label={`View learning path: ${path.title}`}>
              View learning path <NavSymbol name="arrow"/>
            </Link>}
          </article>)}
        </div>
      </section>

      <section className={styles.band} aria-labelledby="benefits-title">
        <div className={`${styles.section} ${styles.benefits}`}>
          <div><span className={styles.label}>Why a path?</span><h2 id="benefits-title">Less wondering what comes next.</h2></div>
          <ul>{benefits.map(([title, copy]) => <li key={title}><h3>{title}</h3><p>{copy}</p></li>)}</ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="academy-title">
        <h2 id="academy-title">Make the map your own.</h2>
        <p>Explore the academy and follow whichever idea catches your attention.</p>
        <div className={hero.actions}><Link href="/academy">Explore the academy <NavSymbol name="arrow"/></Link></div>
      </section>
      <HomeChatbot/>
    </div>
  </Shell>;
}
