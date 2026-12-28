import type { AcademyTopic, TopicSlug } from '@/data/system-design-curriculum';
import InterviewQuestions from '../interview-questions';
import LessonContents from '../lesson-contents';
import SuggestedTopics from '../suggested-topics';
import FurtherReading, { hasFurtherReading } from '../further-reading';
import RelatedArticles from '../related-articles';
import { TopicBreadcrumb } from '../topic-breadcrumb';
import styles from '../lesson.module.css';
import DistributedExercise from './distributed-exercise';
import { distributedStates } from './distributed-states';
import { distributedLessons } from './distributed-data';

const related: Partial<Record<TopicSlug, TopicSlug[]>> = {
  'distributed-systems-fundamentals': ['distributed-consensus','data-consistency','distributed-failure-handling'],
  'distributed-consensus': ['distributed-coordination','data-replication-strategies','distributed-failure-handling'],
  'distributed-coordination': ['distributed-consensus','distributed-failure-handling','distributed-id-generation'],
  'distributed-id-generation': ['distributed-coordination','distributed-systems-fundamentals','database-architecture'],
  'apache-kafka-architecture': ['distributed-messaging','message-delivery-guarantees','event-sourcing'],
  'message-delivery-guarantees': ['distributed-messaging','distributed-transaction-patterns','apache-kafka-architecture'],
  'data-replication-strategies': ['database-replication','distributed-consensus','distributed-databases'],
  'distributed-databases': ['database-architecture','data-replication-strategies','data-consistency'],
  'distributed-transaction-patterns': ['distributed-transactions','message-delivery-guarantees','event-sourcing'],
  'event-sourcing': ['cqrs-architecture','distributed-messaging','distributed-transaction-patterns'],
  'cqrs-architecture': ['event-sourcing','eventual-consistency-in-practice','distributed-messaging'],
  'distributed-failure-handling': ['fault-tolerance','distributed-coordination','distributed-consensus'],
};
export default function DistributedLesson({ topic }: { topic: AcademyTopic }) {
  const lesson = distributedLessons[topic.slug];
  const sections: [string, string][] = [['exercise', 'Interactive design'], ...lesson.sections.map((section, i): [string, string] => [`section-${i + 1}`, section.title]), ...(hasFurtherReading(topic.slug) ? [['further-reading', 'Sources and further reading'] as [string,string]] : []), ['interview', 'Interview questions'], ['suggested', 'Suggested topics']];
  return <div className={`lesson-page ${styles.page}`}><div className={styles.hero}><div className={styles.wrap}><TopicBreadcrumb topic={topic}/><header className={styles.intro}><h1>{topic.title}</h1><p>{lesson.intro}</p></header><DistributedExercise key={topic.slug} scenarios={lesson.scenarios} snapshots={distributedStates[topic.slug]}/></div></div>
    <div className={`${styles.wrap} ${styles.readingLayout}`}><LessonContents sections={sections}/><div><article className={styles.article} aria-label={topic.title}>{lesson.sections.map((section, i) => <section id={`section-${i + 1}`} key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</section>)}<FurtherReading slug={topic.slug}/></article><InterviewQuestions questions={lesson.questions}/><RelatedArticles slug={topic.slug}/><SuggestedTopics slugs={related[topic.slug] ?? []}/></div></div>
  </div>;
}
