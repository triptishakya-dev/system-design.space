import Link from '@/components/navigation-link';
import type { AcademyTopic, TopicSlug } from '@/data/system-design-curriculum';
import { introductionOrbLesson } from '@/data/orb-lessons';
import { HomeChatbot } from '@/components/home-chatbot';
import InterviewQuestions from '../../interview-questions';
import LessonContents from '../../lesson-contents';
import LessonOrb, { LessonOrbProvider } from '../../lesson-orb';
import SuggestedTopics from '../../suggested-topics';
import { TopicBreadcrumb } from '../../topic-breadcrumb';
import base from '../../lesson.module.css';
import media from '../how-the-internet-works/lesson-media.module.css';
import Article from './article';
import Journey from './journey';
import Quiz from './quiz';
import { questions } from './questions';

const sections = [
  ['request-journey','Build a grocery app'], ['reels','Watch and review'], ['orb-guide','Ask ORB'], ['article','Understanding system design'],
  ['what-system','What is a system?'], ['what-design','What is system design?'], ['why','Why system design matters'], ['development','System design and development'],
  ['example','Grocery app example'], ['requirements','Requirements'], ['components','Building blocks'], ['request-response','Request and response'],
  ['data','Where data lives'], ['performance','Performance'], ['scalability','Scalability'], ['reliability','Availability and reliability'],
  ['security','Security and privacy'], ['architecture','Architecture choices'], ['tradeoffs','Advantages and trade-offs'], ['workflow','Design workflow'],
  ['put-together','Putting it together'], ['mistakes','Common mistakes'], ['quiz','Quiz'], ['interview','Interview questions'], ['suggested','Suggested topics'],
] as const;
const suggested = ['how-the-internet-works','client-server-architecture','database-fundamentals','performance-fundamentals','scalability-fundamentals','reliability-and-availability','system-design-workflow','caching-fundamentals'] satisfies TopicSlug[];

export default function IntroductionLesson({ topic }: { topic: AcademyTopic }) {
  return <div className={`lesson-page ${base.page}`}><LessonOrbProvider lessonId={introductionOrbLesson.id}>
    <div className={base.hero}><div className={base.wrap}>
      <TopicBreadcrumb topic={topic}/>
      <header className={base.intro}><h1>{topic.title}</h1><p>What happens when you open an app, search for a product, or place an order? Explore how applications are organized, how their parts work together, and how engineers make decisions as a system grows.</p></header>
      <Journey/>
      <section id="reels" className={media.media} aria-labelledby="intro-media-heading"><h2 id="intro-media-heading">Watch and review</h2><div className={media.links}>
        <a className={media.companion} href="https://www.youtube.com/watch?v=m8Icp_Cid5o" target="_blank" rel="noreferrer"><span className={media.play} aria-hidden="true">▶</span><div><p className={media.label}>Companion course · freeCodeCamp.org</p><h3>System Design for Beginners Course</h3><p className={media.description}>An optional, in-depth introduction · YouTube opens in a new tab</p></div><span aria-hidden="true">↗</span></a>
        <a href="https://www.youtube.com/watch?v=YFqyZAEGszk" target="_blank" rel="noreferrer"><span className={media.play} aria-hidden="true">▶</span><div><p className={media.label}>Short video · Intellipaat</p><h3>What Is System Design?</h3><p className={media.description}>A quick overview of components · YouTube</p></div><span aria-hidden="true">↗</span></a>
        <a href="https://www.youtube.com/watch?v=REFnQE3F8fM" target="_blank" rel="noreferrer"><span className={media.play} aria-hidden="true">▶</span><div><p className={media.label}>Short video · Studytonight · Hindi</p><h3>What is System Design?</h3><p className={media.description}>A house-building analogy · YouTube</p></div><span aria-hidden="true">↗</span></a>
      </div><p className={media.description}>Want more? <Link href="/reels">Explore the reels library →</Link></p></section>
      <LessonOrb guideId="orb-guide" title="Ask ORB about system design" description="Explore a component, compare design choices, or ask ORB to explain the grocery app in simple words."/>
      <HomeChatbot/>
    </div></div>
    <div className={`${base.wrap} ${base.readingLayout}`}><LessonContents sections={sections}/><div>
      <Article/><Quiz/><InterviewQuestions questions={questions}/>
      <p className={base.source}>Continue with How the Internet Works. Some suggested curriculum topics are still being prepared.</p>
      <SuggestedTopics slugs={suggested}/>
    </div></div>
  </LessonOrbProvider></div>;
}
