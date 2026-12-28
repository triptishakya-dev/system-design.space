import type { AcademyTopic, TopicSlug } from '@/data/system-design-curriculum';
import InterviewQuestions from '../interview-questions';
import LessonContents from '../lesson-contents';
import SuggestedTopics from '../suggested-topics';
import FurtherReading, { hasFurtherReading } from '../further-reading';
import { TopicBreadcrumb } from '../topic-breadcrumb';
import styles from '../lesson.module.css';
import HldExercise from './hld-exercise';
import { hldVisuals } from './hld-visuals';
import { hldLessons } from './hld-data';

const related: Partial<Record<TopicSlug, TopicSlug[]>> = {
  'hld-fundamentals': ['system-design-workflow', 'monolithic-architecture', 'microservices-architecture'],
  'monolithic-architecture': ['application-architecture', 'microservices-architecture', 'hld-fundamentals'],
  'microservices-architecture': ['service-communication', 'service-discovery', 'database-architecture'],
  'service-communication': ['microservices-architecture', 'distributed-messaging', 'fault-tolerance'],
  'service-discovery': ['load-balancing', 'dns-architecture', 'microservices-architecture'],
  'api-design-at-scale': ['api-fundamentals', 'api-gateways', 'service-communication'],
  'database-architecture': ['database-replication', 'database-partitioning', 'data-consistency'],
  'distributed-caching': ['caching-fundamentals', 'redis-architecture', 'data-consistency'],
  'data-consistency': ['database-replication', 'cap-theorem', 'eventual-consistency-in-practice'],
  'cap-theorem': ['data-consistency', 'eventual-consistency-in-practice', 'high-availability'],
  'distributed-transactions': ['database-transactions', 'distributed-messaging', 'data-consistency'],
  'eventual-consistency-in-practice': ['data-consistency', 'database-replication', 'distributed-messaging'],
  'distributed-messaging': ['message-queues', 'event-driven-architecture', 'distributed-transactions'],
  'fault-tolerance': ['reliability-and-availability', 'service-communication', 'high-availability'],
  'high-availability': ['reliability-and-availability', 'database-replication', 'fault-tolerance'],
};
export default function HldLesson({ topic }: { topic: AcademyTopic }) {
  const lesson = hldLessons[topic.slug];
  const decisions = Object.fromEntries(lesson.scenarios.map(scenario => [scenario.name, scenario.decision]));
  const sections: [string, string][] = [['exercise', 'Interactive design'], ...lesson.sections.map((section, i): [string, string] => [`section-${i + 1}`, section.title]), ...(hasFurtherReading(topic.slug) ? [['further-reading', 'Sources and further reading'] as [string,string]] : []), ['interview', 'Interview questions'], ['suggested', 'Suggested topics']];
  return <div className={`lesson-page ${styles.page}`}><div className={styles.hero}><div className={styles.wrap}><TopicBreadcrumb topic={topic}/><header className={styles.intro}><h1>{topic.title}</h1><p>{lesson.intro}</p></header><HldExercise key={topic.slug} scenarios={lesson.scenarios} decisions={decisions} visuals={hldVisuals[topic.slug]}/></div></div>
    <div className={`${styles.wrap} ${styles.readingLayout}`}><LessonContents sections={sections}/><div><article className={styles.article} aria-label={topic.title}>{lesson.sections.map((section, i) => <section id={`section-${i + 1}`} key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</section>)}<FurtherReading slug={topic.slug}/></article><InterviewQuestions questions={lesson.questions}/><SuggestedTopics slugs={related[topic.slug] ?? []}/></div></div>
  </div>;
}
