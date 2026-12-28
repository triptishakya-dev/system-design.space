import type { AcademyTopic, TopicSlug } from '@/data/system-design-curriculum';
import InterviewQuestions from '../interview-questions';
import LessonContents from '../lesson-contents';
import SuggestedTopics from '../suggested-topics';
import FurtherReading, { hasFurtherReading } from '../further-reading';
import { TopicBreadcrumb } from '../topic-breadcrumb';
import styles from '../lesson.module.css';
import diagram from '../part-07/case-lesson.module.css';
import DistributedExercise from '../part-05/distributed-exercise';
import { coreLessons } from './emerging-core';
import { dataLessons } from './emerging-data';
import { additionalScenarios } from './emerging-scenarios';

const lessons = { ...coreLessons, ...dataLessons };
const related: Partial<Record<TopicSlug, TopicSlug[]>> = {
  'serverless-architecture': ['event-driven-architecture', 'message-queues', 'cloud-architecture'],
  'edge-computing': ['cdn-architecture', 'caching-fundamentals', 'multi-region-systems'],
  'multi-region-systems': ['database-replication', 'high-availability', 'disaster-recovery'],
  'real-time-systems': ['distributed-messaging', 'message-delivery-guarantees', 'design-real-time-location-tracking'],
  'ai-system-architecture': ['vector-database-architecture', 'gpu-infrastructure', 'design-an-ai-inference-platform'],
  'vector-database-architecture': ['ai-system-architecture', 'database-indexing', 'design-a-search-engine'],
  'agentic-system-architecture': ['ai-system-architecture', 'security-architecture', 'distributed-transaction-patterns'],
  'gpu-infrastructure': ['ai-system-architecture', 'design-an-ai-inference-platform', 'kubernetes-architecture'],
  'large-scale-data-processing': ['distributed-messaging', 'event-driven-architecture', 'message-delivery-guarantees'],
  'system-architecture-trade-offs': ['cap-theorem', 'data-consistency', 'scalability-fundamentals'],
};
export default function EmergingLesson({ topic }: { topic: AcademyTopic }) {
  const lesson = lessons[topic.slug];
  const scenarios = [...lesson.scenarios, additionalScenarios[topic.slug]];
  const snapshots = Object.fromEntries(scenarios.map(scenario => [scenario.name, scenario.steps.map(step => step.snapshot)]));
  const sections: [string,string][] = [['exercise', 'Interactive design'], ['architecture', 'Architecture'], ...lesson.sections.map((section,i):[string,string] => [`section-${i+1}`, section.title]), ...(hasFurtherReading(topic.slug) ? [['further-reading', 'Sources and further reading'] as [string,string]] : []), ['interview','Interview questions'], ['suggested','Suggested topics']];
  return <div className={`lesson-page ${styles.page}`}><div className={styles.hero}><div className={styles.wrap}><TopicBreadcrumb topic={topic}/><header className={styles.intro}><h1>{topic.title}</h1><p>{lesson.intro}</p></header><DistributedExercise key={topic.slug} scenarios={scenarios} snapshots={snapshots} title="Explore the architecture" showStateHeading showJourneyHistory showScenarioComparison/></div></div><div className={`${styles.wrap} ${styles.readingLayout}`}><LessonContents sections={sections}/><div><article className={styles.article} aria-label={topic.title}><section id="architecture"><figure className={diagram.architecture}><figcaption>Illustrative architecture</figcaption><p>Follow the components and interactions in this teaching example.</p><pre tabIndex={0} aria-label="Illustrative architecture diagram">{lesson.diagram}</pre></figure></section>{lesson.sections.map((section,i) => <section id={`section-${i+1}`} key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</section>)}<FurtherReading slug={topic.slug}/></article><InterviewQuestions questions={lesson.questions}/><SuggestedTopics slugs={related[topic.slug] ?? []}/></div></div></div>;
}
