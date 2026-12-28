import Link from "next/link";
import { Shell } from "@/components/site";
import hero from "@/components/home-hero.module.css";
import styles from "./topic.module.css";

export default function LoadingTopic() {
  return <Shell>
    <div className={`lesson-page ${styles.page}`} aria-busy="true">
      <section className={hero.hero} aria-labelledby="topic-loading-title">
        <div className={hero.wrap}>
          <nav className={styles.crumbs} aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span>
            <Link href="/academy">System Design Academy</Link><span aria-hidden="true">/</span>
            <span>Loading lesson</span>
          </nav>
          <div className={hero.layout}>
            <div className={hero.copy} role="status">
              <span className={hero.eyebrow}>System Design Academy</span>
              <h1 id="topic-loading-title">Loading lesson…</h1>
              <p>Preparing the lesson for you.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  </Shell>;
}
