import type { AcademyTopic, TopicSlug } from "@/data/system-design-curriculum";
import InterviewQuestions from "../interview-questions";
import LessonContents from "../lesson-contents";
import SuggestedTopics from "../suggested-topics";
import { TopicBreadcrumb } from "../topic-breadcrumb";
import styles from "../lesson.module.css";
import FundamentalsExercise from "./fundamentals-exercise";
import { fundamentals } from "./fundamentals-data";

export default function FundamentalsLesson({ topic }: { topic: AcademyTopic }) {
  const lesson = fundamentals[topic.slug];
  const sections: [string, string][] = [["exercise", "Interactive exercise"], ...lesson.sections.map((section, index): [string, string] => [`section-${index + 1}`, section.title])];
  sections.push(["interview", "Interview questions"], ["suggested", "Suggested topics"]);
  const suggested = (["introduction-to-system-design", "system-design-workflow", "api-fundamentals"] as TopicSlug[]).filter(slug => slug !== topic.slug);
  return <div className={`lesson-page ${styles.page}`}>
    <div className={styles.hero}><div className={styles.wrap}>
      <TopicBreadcrumb topic={topic} />
      <header className={styles.intro}><h1>{topic.title}</h1><p>{lesson.intro}</p></header>
      <FundamentalsExercise key={topic.slug} slug={topic.slug} />
    </div></div>
    <div className={`${styles.wrap} ${styles.readingLayout}`}>
      <LessonContents sections={sections} />
      <div><article className={styles.article} aria-label={topic.title}>
        {lesson.sections.map((section, index) => <section id={`section-${index + 1}`} key={section.title}>
          <h2>{section.title}</h2>{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </section>)}
      </article>
      <InterviewQuestions questions={lesson.questions} />
      <SuggestedTopics slugs={suggested} /></div>
    </div>
  </div>;
}
