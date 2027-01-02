import Link from "@/components/navigation-link";
import { academyTopics, type TopicSlug } from "@/data/system-design-curriculum";
import styles from "./lesson.module.css";

export default function SuggestedTopics({ slugs }: { slugs: readonly TopicSlug[] }) {
  return <section id="suggested" className={styles.section} aria-labelledby="suggested-heading">
    <h2 id="suggested-heading">Suggested System Design topics</h2>
    <div className={styles.suggested}>
      {slugs.map(slug => {
        const topic = academyTopics.find(item => item.slug === slug);
        if (!topic) return null;
        return <Link key={slug} href={`/topics/${slug}`}>
          <span className={styles.label}>{topic.level.toLowerCase()}</span>
          <h3>{topic.title} <span aria-hidden="true">↗</span></h3>
          <p>{topic.summary}</p>
        </Link>;
      })}
    </div>
  </section>;
}
