import type { AcademyTopic } from '@/data/system-design-curriculum';
import InterviewQuestions from '../interview-questions';
import LessonContents from '../lesson-contents';
import SuggestedTopics from '../suggested-topics';
import { TopicBreadcrumb } from '../topic-breadcrumb';
import styles from '../lesson.module.css';
import diagram from '../part-07/case-lesson.module.css';
import DistributedExercise from '../part-05/distributed-exercise';
import { remainingLessons } from './remaining-data';

export default function RemainingLesson({ topic }: { topic: AcademyTopic }) {
  const lesson = remainingLessons[topic.slug];
  const snapshots = Object.fromEntries(lesson.scenarios.map(scenario => [scenario.name, scenario.steps.map(step => step.snapshot)]));
  const sections: [string, string][] = [['exercise', 'Interactive design'], ['architecture', 'Architecture'], ...lesson.sections.map((section, i): [string, string] => [`section-${i + 1}`, section.title]), ['sources', 'Sources'], ['interview', 'Interview questions'], ['suggested', 'Suggested topics']];
  const sources = topic.slug === 'multi-tenant-architecture' ? [
    ['AWS: Tenant isolation', 'https://docs.aws.amazon.com/whitepapers/latest/saas-architecture-fundamentals/tenant-isolation.html'],
    ['Microsoft: Tenancy models', 'https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/tenancy-models'],
    ['Microsoft: Multitenant storage and data', 'https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/approaches/storage-data'],
  ] : [
    ['AWS: Cost optimization design principles', 'https://docs.aws.amazon.com/wellarchitected/latest/framework/cost-design-principles.html'],
    ['AWS: Select resources based on metrics', 'https://docs.aws.amazon.com/wellarchitected/latest/framework/cost06-bp03.html'],
  ];
  const related = topic.slug === 'multi-tenant-architecture' ? ['security-architecture', 'database-architecture', 'rate-limiting'] as const : ['scalability-fundamentals', 'monitoring-and-alerting', 'cloud-architecture'] as const;
  return <div className={`lesson-page ${styles.page}`}><div className={styles.hero}><div className={styles.wrap}><TopicBreadcrumb topic={topic}/><header className={styles.intro}><h1>{topic.title}</h1><p>{lesson.intro}</p></header><DistributedExercise scenarios={lesson.scenarios} snapshots={snapshots} title="Explore the design" showStateHeading showJourneyHistory showScenarioComparison/></div></div><div className={`${styles.wrap} ${styles.readingLayout}`}><LessonContents sections={sections}/><div><article className={styles.article} aria-label={topic.title}><section id="architecture"><figure className={diagram.architecture}><figcaption>Illustrative architecture</figcaption><pre tabIndex={0} aria-label="Illustrative architecture diagram">{lesson.diagram}</pre></figure></section>{lesson.sections.map((section, i) => <section id={`section-${i + 1}`} key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</section>)}<section id="sources"><h2>Sources and further reading</h2><ul>{sources.map(([title, href]) => <li key={href}><a href={href}>{title}</a></li>)}</ul></section></article><InterviewQuestions questions={lesson.questions}/><SuggestedTopics slugs={[...related]}/></div></div></div>;
}
