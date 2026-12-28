import type { AcademyTopic, TopicSlug } from '@/data/system-design-curriculum';
import InterviewQuestions from '../interview-questions';
import LessonContents from '../lesson-contents';
import SuggestedTopics from '../suggested-topics';
import FurtherReading, { hasFurtherReading } from '../further-reading';
import { TopicBreadcrumb } from '../topic-breadcrumb';
import styles from '../lesson.module.css';
import LldExercise from './lld-exercise';
import { lldLessons } from './lld-data';
import { lldDecisions } from './lld-decisions';

const related: Partial<Record<TopicSlug, TopicSlug[]>> = {
  'object-oriented-programming': ['solid-principles', 'uml-diagrams', 'lld-interview-practice'],
  'solid-principles': ['object-oriented-programming', 'dependency-injection', 'clean-architecture'],
  'uml-diagrams': ['object-oriented-programming', 'domain-driven-design', 'lld-interview-practice'],
  'creational-design-patterns': ['structural-design-patterns', 'behavioral-design-patterns', 'solid-principles'],
  'structural-design-patterns': ['creational-design-patterns', 'behavioral-design-patterns', 'solid-principles'],
  'behavioral-design-patterns': ['structural-design-patterns', 'object-oriented-programming', 'lld-interview-practice'],
  'dependency-injection': ['solid-principles', 'repository-pattern', 'clean-architecture'],
  'repository-pattern': ['dependency-injection', 'database-transactions', 'clean-architecture'],
  'clean-architecture': ['solid-principles', 'dependency-injection', 'domain-driven-design'],
  'domain-driven-design': ['object-oriented-programming', 'clean-architecture', 'repository-pattern'],
  'concurrency-fundamentals': ['database-transactions', 'object-oriented-programming', 'lld-interview-practice'],
  'lld-interview-practice': ['object-oriented-programming', 'uml-diagrams', 'concurrency-fundamentals'],
};
export default function LldLesson({ topic }: { topic: AcademyTopic }) {
  const lesson = lldLessons[topic.slug];
  const sections: [string, string][] = [['exercise', 'Interactive design'], ...lesson.sections.map((s, i): [string, string] => [`section-${i + 1}`, s.title]), ...(hasFurtherReading(topic.slug) ? [['further-reading', 'Sources and further reading'] as [string,string]] : []), ['interview', 'Interview questions'], ['suggested', 'Suggested topics']];
  return <div className={`lesson-page ${styles.page}`}><div className={styles.hero}><div className={styles.wrap}><TopicBreadcrumb topic={topic}/><header className={styles.intro}><h1>{topic.title}</h1><p>{lesson.intro}</p></header><LldExercise key={topic.slug} scenarios={lesson.scenarios} decisions={lldDecisions[topic.slug]}/></div></div>
    <div className={`${styles.wrap} ${styles.readingLayout}`}><LessonContents sections={sections}/><div><article className={styles.article} aria-label={topic.title}>{lesson.sections.map((s, i) => <section id={`section-${i + 1}`} key={s.title}><h2>{s.title}</h2>{s.paragraphs.map(p => <p key={p}>{p}</p>)}</section>)}<FurtherReading slug={topic.slug}/></article><InterviewQuestions questions={lesson.questions}/><SuggestedTopics slugs={related[topic.slug] ?? []}/></div></div>
  </div>;
}
