import type { AcademyTopic, TopicSlug } from '@/data/system-design-curriculum';
import type { InterviewQuestion } from '../interview-questions';
import InterviewQuestions from '../interview-questions';
import LessonContents from '../lesson-contents';
import SuggestedTopics from '../suggested-topics';
import FurtherReading, { hasFurtherReading } from '../further-reading';
import { TopicBreadcrumb } from '../topic-breadcrumb';
import styles from '../lesson.module.css';
import DistributedExercise from '../part-05/distributed-exercise';
import local from './case-lesson.module.css';
import { foundations } from './cases-foundations';
import { content } from './cases-content';
import { realtime } from './cases-realtime';
import { commerce } from './cases-commerce';
import { extraScenarios } from './cases-extra';
import { deepScenarios } from './cases-deep';
const lessons = {...foundations,...content,...realtime,...commerce};
const related:Partial<Record<TopicSlug,TopicSlug[]>> = {
 'design-a-url-shortener':['distributed-id-generation','caching-fundamentals','design-a-rate-limiter'],
 'design-a-rate-limiter':['rate-limiting','redis-architecture','api-gateways'],
 'design-a-notification-system':['message-queues','message-delivery-guarantees','distributed-messaging'],
 'design-a-logging-system':['observability','distributed-messaging','monitoring-and-alerting'],
 'design-a-search-engine':['database-indexing','distributed-databases','caching-fundamentals'],
 'design-google-drive':['object-storage','data-consistency','distributed-systems-fundamentals'],
 'design-youtube':['object-storage','cdn-architecture','message-queues'],
 'design-netflix':['cdn-architecture','object-storage','high-availability'],
 'design-whatsapp':['message-delivery-guarantees','distributed-messaging','security-architecture'],
 'design-instagram':['distributed-caching','message-queues','object-storage'],
 'design-real-time-location-tracking':['distributed-messaging','data-consistency','security-architecture'],
 'design-uber':['design-real-time-location-tracking','data-consistency','distributed-transaction-patterns'],
 'design-amazon-e-commerce':['database-transactions','distributed-transaction-patterns','design-a-payment-gateway'],
 'design-a-payment-gateway':['distributed-transaction-patterns','message-delivery-guarantees','security-architecture'],
 'design-an-ai-inference-platform':['kubernetes-architecture','observability','fault-tolerance'],
};
export default function CaseLessonPage({ topic }: {topic:AcademyTopic}) {
 const lesson=lessons[topic.slug];
 const scenarios=[...lesson.scenarios,...(extraScenarios[topic.slug] ?? []), deepScenarios[topic.slug]];
 const snapshots=Object.fromEntries(scenarios.map(scenario=>[scenario.name,scenario.steps.map(step=>step.snapshot)]));
 const sections:[string,string][]=[['exercise','Interactive case study'],['architecture','Architecture'],...lesson.sections.map((section,i):[string,string]=>[`section-${i+1}`,section.title]),...(hasFurtherReading(topic.slug) ? [['further-reading', 'Sources and further reading'] as [string,string]] : []), ['interview','Interview questions'],['suggested','Suggested topics']];
 const guided:InterviewQuestion={id:'end-to-end',difficulty:'Hard',mostAsked:false,prompt:`How would you approach the ${topic.title} case study in a system design interview?`,answer:`Clarify users, scope and quality goals first. ${lesson.sections[0].paragraphs[0]} State workload assumptions and estimate peak capacity, then draw the components and trace a request. ${lesson.sections[1].paragraphs[0]} Identify a bottleneck and failure, compare alternatives and validate the design against the stated goals.`};
 return <div className={`lesson-page ${styles.page}`}><div className={styles.hero}><div className={styles.wrap}><TopicBreadcrumb topic={topic}/><header className={styles.intro}><h1>{topic.title}</h1><p>{lesson.intro}</p></header><DistributedExercise key={topic.slug} scenarios={scenarios} snapshots={snapshots} title="Explore the case study" showStateHeading showJourneyHistory/></div></div><div className={`${styles.wrap} ${styles.readingLayout}`}><LessonContents sections={sections}/><div><article className={styles.article} aria-label={topic.title}><section id="architecture"><figure className={local.architecture}><figcaption>Illustrative architecture</figcaption><p>Components and connections for this teaching example; real deployments depend on their requirements.</p><pre tabIndex={0} aria-label="Illustrative architecture diagram">{lesson.diagram}</pre></figure></section>{lesson.sections.map((section,i)=><section id={`section-${i+1}`} key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(paragraph=><p key={paragraph}>{paragraph}</p>)}</section>)}<FurtherReading slug={topic.slug}/></article><InterviewQuestions questions={[...lesson.questions,guided]}/><SuggestedTopics slugs={related[topic.slug] ?? []}/></div></div></div>;
}
