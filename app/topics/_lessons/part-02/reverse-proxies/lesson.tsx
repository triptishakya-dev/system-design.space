import type { AcademyTopic } from "@/data/system-design-curriculum";
import { HomeChatbot } from "@/components/home-chatbot";
import { reverseProxyOrbLesson } from "@/data/orb-lessons";
import Link from "@/components/navigation-link";
import LessonOrb, { LessonOrbProvider } from "../../lesson-orb";
import LessonContents from "../../lesson-contents";
import InterviewQuestions from "../../interview-questions";
import SuggestedTopics from "../../suggested-topics";
import { TopicBreadcrumb } from "../../topic-breadcrumb";
import ProxyJourney from "./proxy-journey";
import { questions } from "./questions";
import { topics } from "./lesson-data";
import styles from "../../lesson.module.css";
import visual from "../load-balancing/lesson.module.css";
import media from "../../part-01/how-the-internet-works/lesson-media.module.css";
import local from "./lesson.module.css";

const sections: ReadonlyArray<readonly [string, string]> = [["request-journey", "Request journey"], ["reels", "Watch and review"], ["orb-guide", "Ask ORB"], ["article", "Understanding reverse proxies"], ...topics.map(topic => [topic.id, topic.title] as const), ["quiz", "Quiz"], ["interview", "Interview questions"], ["suggested", "Suggested topics"]];
const diagrams: Record<string, { caption: string; lines: string[][] }> = {
  how: { caption: "Request and response", lines: [["Client", "Reverse proxy", "Backend"], ["Backend", "Reverse proxy", "Client"]] },
  architecture: { caption: "A possible application path", lines: [["Client", "DNS lookup", "Proxy", "API", "Database"]] },
  forward: { caption: "Different proxy roles", lines: [["Client", "Forward proxy", "Internet"], ["Client", "Reverse proxy", "Backend"]] },
  "request-routing": { caption: "Example routing rules", lines: [["/api", "Proxy", "API service"], ["/images", "Proxy", "Image service"]] },
  tls: { caption: "Two separate connections", lines: [["Client", "HTTPS", "Proxy"], ["Proxy", "HTTPS if configured", "Backend"]] },
  cache: { caption: "Cache hit and miss", lines: [["Request", "Cache hit", "Response"], ["Request", "Cache miss", "Backend"]] },
  headers: { caption: "Trusted forwarding boundary", lines: [["Client", "Trusted proxy sets header", "Backend"]] },
  availability: { caption: "Redundant proxy instances", lines: [["Client", "Entry point", "Proxy A / B", "Backends"]] },
};
function Flow({ caption, lines }: { caption: string; lines: string[][] }) { return <figure className={visual.topicExample}><figcaption>{caption}</figcaption><div className={visual.exampleFlows}>{lines.map((line, i) => <div className={visual.exampleFlow} key={i}>{line.map((node, j) => <span className={visual.exampleStepGroup} key={j}>{j > 0 && <span className={visual.exampleArrow} aria-hidden="true">→</span>}<span className={visual.exampleStep}>{node}</span></span>)}</div>)}</div></figure>; }
const config = `# Example: direct clients, HTTP only; the upstream listens locally.
server {
    listen 8080;
    location /api/ {
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_pass http://127.0.0.1:3001;
    }
}`;
export default function ReverseProxyLesson({ topic }: { topic: AcademyTopic }) { return <div className={`lesson-page ${styles.page}`}><LessonOrbProvider lessonId={reverseProxyOrbLesson.id}>
  <div className={styles.hero}><div className={styles.wrap}><TopicBreadcrumb topic={topic}/><header className={styles.intro}><h1>Reverse Proxies</h1><p>Follow a request through a reverse proxy and explore how routing, caching, TLS, and backend failures affect its journey.</p></header><ProxyJourney/>
    <section id="reels" className={media.media} aria-labelledby="proxy-media"><h2 id="proxy-media">Watch and review</h2><div className={`${media.links} ${local.resourceLinks}`}><Link href="/reels"><span className={media.play} aria-hidden="true">▶</span><div><p className={media.label}>Short videos</p><h3>Explore engineering reels</h3><p className={media.description}>Browse the video library</p></div><span aria-hidden="true">↗</span></Link></div></section>
    <LessonOrb guideId="orb-guide" title="Ask ORB about reverse proxies" description="Explore request routing, proxy headers, caching, or backend failures."/><HomeChatbot/>
  </div></div>
  <div className={`${styles.wrap} ${styles.readingLayout}`}><LessonContents sections={sections}/><div><article id="article" className={`${styles.article} ${visual.lessonArticle}`} aria-labelledby="proxy-article-title"><h2 id="proxy-article-title">Understanding reverse proxies</h2><p>Follow the request journey above, then explore the configuration and trade-offs behind each step.</p>
    {topics.map((topic, index) => <section id={topic.id} key={topic.id}><h2>{index + 1}. {topic.title}</h2><p>{topic.text}</p>{diagrams[topic.id] && <Flow {...diagrams[topic.id]}/ >}{topic.id === "configuration" && <pre className={local.code} tabIndex={0} aria-label="Example NGINX configuration"><code>{config}</code></pre>}<p><strong>Example:</strong> {topic.example}</p></section>)}
    <section id="quiz" className={visual.quiz}><h2>27. Quiz</h2><p>Open a question to check your understanding.</p><details><summary>Does every reverse proxy request reach the backend?</summary><p>No. A cache hit, access-control rejection, or rate-limit response can be served by the proxy without contacting the backend.</p></details><details><summary>Does client-to-proxy HTTPS automatically encrypt the upstream hop?</summary><p>No. The proxy-to-backend connection is separate and must be configured for TLS if that hop needs encryption.</p></details><details><summary>Is it safe to trust forwarding headers from every client?</summary><p>No. Configure trusted proxy boundaries and sanitize or set forwarding headers according to the deployment.</p></details></section>
  </article><InterviewQuestions questions={questions}/><SuggestedTopics slugs={["load-balancing", "dns-architecture", "caching-fundamentals", "api-gateways"]}/></div></div>
</LessonOrbProvider></div>; }
