import type { AcademyTopic, TopicSlug } from '@/data/system-design-curriculum';
import InterviewQuestions from '../interview-questions';
import LessonContents from '../lesson-contents';
import SuggestedTopics from '../suggested-topics';
import FurtherReading, { hasFurtherReading } from '../further-reading';
import { TopicBreadcrumb } from '../topic-breadcrumb';
import styles from '../lesson.module.css';
import DistributedExercise from '../part-05/distributed-exercise';
import { infrastructureLessons } from './infrastructure-data';
import { infrastructureExtraScenarios } from './infrastructure-scenarios';

const related: Partial<Record<TopicSlug, TopicSlug[]>> = {
  'cloud-architecture':['container-architecture','high-availability','disaster-recovery'],
  'container-architecture':['kubernetes-architecture','ci-cd-architecture','cloud-architecture'],
  'kubernetes-architecture':['container-architecture','observability','ci-cd-architecture'],
  'infrastructure-as-code':['cloud-architecture','ci-cd-architecture','disaster-recovery'],
  'ci-cd-architecture':['infrastructure-as-code','kubernetes-architecture','monitoring-and-alerting'],
  'observability':['monitoring-and-alerting','fault-tolerance','kubernetes-architecture'],
  'monitoring-and-alerting':['observability','reliability-and-availability','disaster-recovery'],
  'security-architecture':['advanced-network-security','api-gateways','cloud-architecture'],
  'advanced-network-security':['security-architecture','cloud-architecture','reverse-proxies'],
  'disaster-recovery':['high-availability','database-replication','monitoring-and-alerting'],
};
export default function InfrastructureLesson({ topic }: { topic: AcademyTopic }) {
  const lesson = infrastructureLessons[topic.slug];
  const scenarios = [...lesson.scenarios, infrastructureExtraScenarios[topic.slug]];
  const snapshots = Object.fromEntries(scenarios.map(scenario => [scenario.name, scenario.steps.map(step => step.snapshot)]));
  const sections: [string,string][] = [['exercise','Interactive design'], ...lesson.sections.map((section,i):[string,string] => [`section-${i+1}`,section.title]), ...(hasFurtherReading(topic.slug) ? [['further-reading', 'Sources and further reading'] as [string,string]] : []), ['interview','Interview questions'], ['suggested','Suggested topics']];
  return <div className={`lesson-page ${styles.page}`}><div className={styles.hero}><div className={styles.wrap}><TopicBreadcrumb topic={topic}/><header className={styles.intro}><h1>{topic.title}</h1><p>{lesson.intro}</p></header><DistributedExercise key={topic.slug} scenarios={scenarios} snapshots={snapshots} title="Explore the infrastructure" showStateHeading/></div></div><div className={`${styles.wrap} ${styles.readingLayout}`}><LessonContents sections={sections}/><div><article className={styles.article} aria-label={topic.title}>{lesson.sections.map((section,i) => <section id={`section-${i+1}`} key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</section>)}<FurtherReading slug={topic.slug}/></article><InterviewQuestions questions={lesson.questions}/><SuggestedTopics slugs={related[topic.slug] ?? []}/></div></div></div>;
}
