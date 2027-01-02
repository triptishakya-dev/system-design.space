import Link from "@/components/navigation-link";
import { academyTopics } from "@/data/system-design-curriculum";
import { HomeChatbot } from "@/components/home-chatbot";
import { Shell } from "@/components/site";
import { loadBalancingOrbLesson } from "@/data/orb-lessons";
import InterviewQuestions from "../../interview-questions";
import LessonOrb, { LessonOrbProvider } from "../../lesson-orb";
import LessonArticleCards from "../../lesson-article-cards";
import LessonContents from "../../lesson-contents";
import SuggestedTopics from "../../suggested-topics";
import { TopicBreadcrumb } from "../../topic-breadcrumb";
import { ConfigExample } from "./config-example";
import BalancingJourney from "./balancing-journey";
import { watchVideo } from "./media";
import { questions } from "./questions";
import lesson from "../../lesson.module.css";
import mediaStyles from "../../part-01/how-the-internet-works/lesson-media.module.css";
import styles from "./lesson.module.css";

const sections = [
  ["request-journey", "Request journey"], ["reels", "Watch and review"], ["orb-guide", "Ask ORB"],
  ["article", "Understanding load balancing"],
  ["what", "What is load balancing?"], ["why", "Why load balancing?"], ["how", "How it works"],
  ["architecture", "Where it fits"], ["types", "Types of load balancers"], ["l4-l7", "L4 vs L7"],
  ["algorithms", "Balancing algorithms"], ["health", "Health checks and failures"],
  ["sessions", "Sessions and sticky routing"], ["tls", "TLS termination"], ["draining", "Connection draining"],
  ["availability", "High availability"], ["scaling", "Scaling and auto-scaling"],
  ["tradeoffs", "Advantages and disadvantages"], ["real-world", "Real-world example"],
  ["mistakes", "Common mistakes"], ["quiz", "Quiz"], ["interview", "Interview questions"], ["suggested", "Suggested topics"],
] as const;

const comparison = [
  ["Sees", "IP, port, TCP/UDP", "URL, headers, cookies, body"],
  ["Routing", "Per connection", "Per request, content-aware"],
  ["TLS", "Usually passthrough", "Can terminate TLS"],
  ["Throughput", "Very high, low latency", "More CPU to parse HTTP"],
  ["Examples", "AWS NLB, IPVS, Maglev", "AWS ALB, NGINX, Envoy, HAProxy"],
];
const examples: Record<string, { caption: string; flows: string[][]; example: string }> = {
  what: { caption: "Distributing incoming requests", flows: [["Customers", "Load balancer", "Server A / B / C"]], example: "An online store sends incoming shoppers to any healthy application server instead of relying on one machine." },
  why: { caption: "Adding capacity", flows: [["Traffic spike", "One server", "Overloaded"], ["Traffic spike", "Load balancer", "Multiple servers"]], example: "If one server can handle 100 requests per second, three similarly sized servers can share more traffic—provided the database and other dependencies can keep up." },
  how: { caption: "A request and its response", flows: [["1. Browser", "2. Load balancer", "3. Server B"], ["4. Server B responds", "Load balancer", "Browser"]], example: "A shopper opens a product page. The balancer selects server B; B builds the response and sends it back through the balancer." },
  architecture: { caption: "A common application path", flows: [["Browser", "DNS lookup", "Balancer address"], ["Browser", "Load balancer", "App servers", "Database"]], example: "DNS returns an address for the store. The browser connects to that address, and the balancer forwards its request to an application server." },
  types: { caption: "Three ways to run a balancer", flows: [["Traffic", "Hardware appliance", "Servers"], ["Traffic", "Software instance", "Servers"], ["Traffic", "Managed cloud service", "Servers"]], example: "A team running in a cloud may use a managed load balancer; a team operating its own data center may deploy software or a hardware appliance." },
  "l4-l7": { caption: "Connection routing versus HTTP routing", flows: [["TCP :443", "L4: IP + port", "Backend"], ["GET /images", "L7: HTTP path", "Image service"], ["GET /api", "L7: HTTP path", "API service"]], example: "An L4 balancer can select a destination for a TCP connection. An L7 balancer can inspect an HTTP path and route /images and /api to different services." },
  algorithms: { caption: "Different ways to choose a backend", flows: [["Round robin", "Request 1 → A", "Request 2 → B"], ["Least connections", "A: 8 open", "B: 3 open → B"], ["Hash user 42", "Same key", "Usually same backend"]], example: "With round robin, three consecutive requests may go to A, B, then C. With least connections, the next connection can go to B if B currently has fewer open connections." },
  health: { caption: "A failed server leaves the pool", flows: [["Health check", "Server A: healthy", "Receives traffic"], ["Health check", "Server B: failed", "Removed from pool"]], example: "After B fails the configured number of checks, the balancer stops sending it new requests. Once it passes the recovery threshold, it can rejoin." },
  sessions: { caption: "A returning shopper and their session", flows: [["Shopper + cookie", "Load balancer", "Server A"], ["Next request + cookie", "Load balancer", "Server A"]], example: "A session cookie can keep a shopper on server A. If A fails and the session only lives in its memory, the shopper may need to sign in again." },
  tls: { caption: "Two connections, two encryption decisions", flows: [["Browser", "HTTPS / TLS", "Load balancer"], ["Load balancer", "TLS if configured", "Backend"]], example: "The balancer decrypts the browser’s HTTPS request, reads the HTTP path, and can establish a separate encrypted connection to the selected backend." },
  draining: { caption: "Taking a server out of service", flows: [["Server A", "Stop new requests", "Finish in-flight work"], ["Drain complete or timeout", "Stop A", "Deploy update"]], example: "Before replacing A, the balancer sends new shoppers to B and C while A finishes a checkout request already in progress." },
  availability: { caption: "Example of redundant balancers", flows: [["Client", "Shared entry point", "Active balancer", "Servers"], ["Active fails", "Failover mechanism", "Standby balancer", "Servers"]], example: "A failover mechanism moves a floating IP to a healthy standby when the active balancer fails. Existing connections may need to reconnect." },
  scaling: { caption: "Responding to increased demand", flows: [["Traffic rises", "Scaling signal", "Start server C"], ["C passes readiness", "Add to pool", "Share new traffic"]], example: "A sustained increase in CPU triggers a scaling policy. The new server starts receiving requests only after it is ready and registered with the balancer." },
  tradeoffs: { caption: "The engineering trade-off", flows: [["More backend instances", "More capacity + resilience"], ["Extra balancing layer", "More cost + operational work"]], example: "A second server can keep a store running during one backend failure, but the team must also operate a redundant balancer and monitor the whole path." },
  "real-world": { caption: "Online store during a sale", flows: [["Shoppers", "L7 load balancer", "Store servers", "Database"], ["Server fails", "Health check removes it", "Healthy servers serve traffic"]], example: "During a sale, the store adds servers as traffic grows. If one fails, the balancer directs new requests elsewhere while the team investigates." },
  mistakes: { caption: "A shared dependency can affect every server", flows: [["Database slows", "Deep checks fail on A + B", "All backends may be removed"]], example: "If every health check requires the same slow database, the balancer may remove every application server at once. Design readiness checks and thresholds around the failure behavior you want." },
  quiz: { caption: "Practice: reason through a failure", flows: [["Server B fails", "Health check detects failure", "New request → A or C"]], example: "Imagine A, B, and C are serving a store and B fails. Explain how the balancer notices, where the next request goes, and what might happen to an existing connection." },
};

function TopicExample({ topic }: { topic: keyof typeof examples }) {
  const { caption, flows, example } = examples[topic];
  return <figure className={styles.topicExample}>
    <figcaption>{caption}</figcaption>
    <div className={styles.exampleFlows}>{flows.map((flow, index) => <div className={styles.exampleFlow} key={index}>
      {flow.map((step, stepIndex) => <span className={styles.exampleStepGroup} key={stepIndex}>
        {stepIndex > 0 && <span className={styles.exampleArrow} aria-hidden="true">→</span>}
        <span className={styles.exampleStep}>{step}</span>
      </span>)}
    </div>)}</div>
    <p><strong>Example:</strong> {example}</p>
  </figure>;
}

export default function LoadBalancingLesson() {
  const topic = academyTopics.find(item => item.slug === "load-balancing")!;
  return <Shell><div className={`lesson-page ${lesson.page}`}><LessonOrbProvider lessonId={loadBalancingOrbLesson.id}>
    <div className={lesson.hero}><div className={lesson.wrap}>
      <TopicBreadcrumb topic={topic}/>
      <header className={lesson.intro}><h1>Load Balancing</h1><p>Follow a request through a load balancer, see how it chooses a server, and explore what changes when traffic grows or a server fails.</p></header>
      <BalancingJourney/>
      <section id="reels" className={mediaStyles.media} aria-labelledby="load-media-heading">
        <h2 id="load-media-heading">Watch and review</h2><div className={mediaStyles.links}>
          <a className={mediaStyles.companion} href={watchVideo.url} target="_blank" rel="noreferrer"><span className={mediaStyles.play} aria-hidden="true">▶</span><div><p className={mediaStyles.label}>Companion video · {watchVideo.publisher}</p><h3>{watchVideo.title}</h3><p className={mediaStyles.description}>Watch on YouTube (opens in a new tab)</p></div><span aria-hidden="true">↗</span></a>
          <Link href="/reels"><span className={mediaStyles.play} aria-hidden="true">▶</span><div><p className={mediaStyles.label}>Short videos</p><h3>Explore engineering reels</h3><p className={mediaStyles.description}>Browse the video library</p></div><span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <LessonOrb guideId="orb-guide" title="Ask ORB about load balancing" description="Explore a routing decision, compare algorithms, or ask what happens when a server fails."/>
      <HomeChatbot/>
    </div></div>
    <div className={`${lesson.wrap} ${lesson.readingLayout}`}><LessonContents sections={sections}/><div>
      <article id="article" className={`${lesson.article} ${styles.lessonArticle}`} aria-labelledby="article-title"><h2 id="article-title">Understanding load balancing</h2>
      <p>Follow the path from a client to a healthy backend, then explore the decisions that help a service handle traffic and recover from failures. Try the scenarios above as you read.</p>
        <section id="what"><h2>What is load balancing?</h2>
          <TopicExample topic="what"/>
          <p>Load balancing distributes incoming traffic across a group of backend servers. A <strong>load balancer</strong> is the component that chooses which healthy server receives a connection or request. The group of servers is often called a server pool.</p>
          <p>Think of a supermarket with several checkout counters: directing customers to different open counters prevents everyone from waiting at the same one. The counters still need enough capacity to serve the customers.</p>
        </section>
        <section id="why"><h2>Why load balancing exists</h2>
          <TopicExample topic="why"/>
          <p>Once a single server can no longer handle peak traffic, you scale <strong>horizontally</strong> by adding more servers. But clients only know one address. The load balancer sits at that address, accepts every connection, and forwards each request to one healthy backend.</p>
        </section>
        <section id="how"><h2>How load balancing works</h2>
          <TopicExample topic="how"/>
          <ol className={styles.mistakes}>
            <li>A client sends a request to the application’s address.</li>
            <li>The request reaches a load balancer, which considers the available backend servers.</li>
            <li>The balancer chooses an eligible server using a routing rule or balancing algorithm.</li>
            <li>The server handles the request and returns a response to the client, typically through the balancer.</li>
          </ol>
          <p>When a server fails its health checks, the balancer can stop sending it new traffic and choose another healthy server.</p>
        </section>
        <section id="architecture"><h2>Where load balancers fit</h2>
          <TopicExample topic="architecture"/>
          <p>A common path is <strong>client → DNS → load balancer → application servers → database</strong>. DNS helps the client find the application’s entry point; the load balancer then distributes traffic to the server pool.</p>
          <p>Load balancers can also sit inside a system, for example between an application service and several instances of a payment service. The precise path depends on the architecture.</p>
        </section>
        <section id="types"><h2>Types of load balancers</h2>
          <TopicExample topic="types"/>
          <p><strong>Hardware appliances</strong> are dedicated devices commonly operated in data centers. <strong>Software load balancers</strong>, such as NGINX, HAProxy, and Envoy, run on general-purpose infrastructure. <strong>Cloud-managed load balancers</strong> are provided as a service, with the provider handling much of the underlying infrastructure.</p>
          <p>Choose based on traffic requirements, operating effort, features, and cost. Each approach still needs appropriate configuration and monitoring.</p>
        </section>
        <section id="l4-l7"><h2>L4 vs L7 balancing</h2>
          <TopicExample topic="l4-l7"/>
          <p><a href="#request-journey">Try L7 path routing in the request journey ↑</a></p>
          <p>Balancers differ in how much of the request they read. A Layer 4 balancer sees IP addresses and ports. A Layer 7 balancer parses HTTP, so it can route on paths, headers and cookies, at the cost of more CPU per request.</p>
          <div className={styles.tableWrap} role="region" aria-label="Layer 4 and Layer 7 comparison" tabIndex={0}>
            <table><thead><tr><th scope="col">Property</th><th scope="col">Layer 4 (transport)</th><th scope="col">Layer 7 (application)</th></tr></thead>
              <tbody>{comparison.map(([label, l4, l7]) => <tr key={label}><th scope="row">{label}</th><td>{l4}</td><td>{l7}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
        <LessonArticleCards video={watchVideo} orb={{
          guideId: "load-balancing-article-orb",
          title: "Ask ORB about health checks",
          description: "Explore when a failed check should take a backend out of rotation and how to avoid a cascading failure.",
        }}>
          <section id="algorithms"><h2>Balancing algorithms</h2>
          <TopicExample topic="algorithms"/>
            <p>Each algorithm chooses from eligible servers. The right choice depends on server capacity, connection duration, and whether related requests need to reach the same backend.</p>
            <h3 id="round-robin">1. Round Robin</h3>
            <p>Round robin sends each new request to the next eligible server in a cycle. With servers A, B, and C, an example sequence is A → B → C → A. It is easy to use when servers have similar capacity and requests have similar costs. It does not account for an unusually slow or expensive request.</p>
            <h3>2. Weighted Round Robin</h3>
            <p>Weighted round robin assigns each server a weight representing its relative capacity. If A, B, and C have weights 2:1:1, a possible sequence is A → A → B → C. Over time A receives roughly twice the share of B or C. Use it for servers with different capacities; exact ordering depends on the implementation.</p>
            <h3 id="least-connections">3. Least Connections</h3>
            <p>Least connections selects the eligible server with the fewest active connections. If A has 8, B has 3, and C has 6, the next connection goes to B. This can help when connection lifetimes vary, such as uploads or WebSockets. Connection count is only a proxy for load: a single connection can be much more expensive than another.</p>
            <ConfigExample/>
            <h3>4. Weighted Least Connections</h3>
            <p>Weighted least connections considers both active connections and server capacity. One common approach compares connections divided by weight: with A at 8 connections and weight 2, B at 3 and weight 1, and C at 6 and weight 1, the ratios are 4, 3, and 6, so B is chosen. When B is unavailable, A’s ratio of 4 is lower than C’s 6. Exact formulas and tie-breaking vary by implementation.</p>
            <h3>5. IP Hash</h3>
            <p>IP hash uses the client’s IP address as input to choose a backend. For example, repeated requests from the same client IP can reach server C while the server pool and configuration remain stable. This can provide basic affinity, but many users behind one NAT can share an IP and create uneven traffic. Client IPs may also change, and the trusted address depends on proxy configuration.</p>
            <h3>6. Consistent Hashing</h3>
            <p>Consistent hashing maps a key, such as a user or cache key, to a backend using a consistent placement scheme, often illustrated as a ring. The same key maps to the same backend while the configuration is stable. When a server joins or leaves, only part of the key space typically moves, which can reduce cache disruption. It does not guarantee even load, and implementations often use virtual nodes to improve distribution. <Link href="/academy#consistent-hashing">Find Consistent Hashing in the Academy.</Link></p>
            <h3>7. Random</h3>
            <p>Random balancing selects an eligible backend at random for each decision. For example, three independent choices might be B → A → C, but other sequences are possible. It is simple and can distribute many similar requests reasonably well; a small number of requests may be uneven, and random choice alone does not account for server load. Some implementations combine random sampling with load information.</p>
            <div className={styles.note}><strong>Interview tip</strong><p>When you draw a balancer, explain how it stays up. Consider two instances behind a floating IP or a managed service across availability zones.</p></div>
          </section>
          <section id="health"><h2>Health checks and failure handling</h2>
          <TopicExample topic="health"/>
          <p><a href="#request-journey">Try Server failure or Server recovery in the request journey ↑</a></p>
            <p>Active checks poll an endpoint like <code>/healthz</code> every few seconds. Passive checks watch real traffic for errors. Keep the health endpoint shallow. If it queries the database, one slow database can mark every server unhealthy at once.</p>
            <p>Use failure and recovery thresholds so a single transient error does not repeatedly remove and restore a server. Checks should reflect whether an instance can serve traffic, while accounting for shared dependencies and the behavior of your load balancer.</p>
            <div className={styles.warning}><strong>Cascading failure</strong><p>Removing servers shifts their load to the rest, which can then fail their checks too. Cap how many servers can be ejected at once.</p></div>
          </section>
        </LessonArticleCards>
        <section id="sessions"><h2>Sticky sessions and session management</h2>
          <TopicExample topic="sessions"/>
          <p><a href="#request-journey">Try Sticky session in the request journey ↑</a></p>
          <p>With <strong>sticky sessions</strong>, the balancer tries to send a user’s subsequent requests to the same backend, often using a cookie. This can help when session data is stored in that server’s memory.</p>
          <p>Stickiness can create uneven traffic, and a failed server can still take its local session data with it. A shared session store or stateless application design lets other servers handle subsequent requests more easily.</p>
        </section>
        <section id="tls"><h2>SSL/TLS termination</h2>
          <TopicExample topic="tls"/>
          <p>With TLS termination, the load balancer decrypts HTTPS traffic using a certificate before forwarding the request. This lets an L7 balancer inspect HTTP paths and headers and centralizes certificate management.</p>
          <p>The connection from the balancer to the backend can also use TLS. Choose whether to re-encrypt based on the security requirements of the network and service; termination does not automatically protect that second connection.</p>
        </section>
        <section id="draining"><h2>Connection draining and deployments</h2>
          <TopicExample topic="draining"/>
          <p><a href="#request-journey">Try Deployment and draining in the request journey ↑</a></p>
          <p>During a deployment or scale-down, <strong>connection draining</strong> removes an instance from selection for new traffic while allowing existing requests or connections time to finish. After the drain period, the instance can be stopped or updated.</p>
          <p>Set a suitable timeout and account for long-lived connections such as WebSockets. Once the timeout expires, remaining connections may still be closed.</p>
        </section>
        <section id="availability"><h2>High availability and load balancer failover</h2>
          <TopicExample topic="availability"/>
          <p>A single load balancer can itself be a single point of failure. Run redundant balancer instances across failure domains, or use a managed service designed for high availability. The client entry point must also be able to reach a healthy instance when another fails.</p>
          <p>For example, a floating IP and failover mechanism may direct traffic to a standby instance; cloud services use provider-specific designs. Test failover and consider shared dependencies, not just the balancers.</p>
        </section>
        <section id="scaling"><h2>Scaling and auto-scaling</h2>
          <TopicExample topic="scaling"/>
          <p><a href="#request-journey">Try Traffic spike in the request journey ↑</a></p>
          <p><strong>Horizontal scaling</strong> adds backend instances to share more work. Auto-scaling adjusts the number of instances using signals such as CPU utilization or request rate. New instances should pass readiness checks before receiving traffic; instances being removed should drain first.</p>
          <p>Scaling takes time and does not eliminate bottlenecks in a database or another shared service. The load balancer itself also needs sufficient capacity.</p>
        </section>
        <section id="tradeoffs"><h2>Advantages and disadvantages</h2>
          <TopicExample topic="tradeoffs"/>
          <div className={styles.pair}>
            <div><h3>Advantages</h3><ul><li>Horizontal scale without client changes</li><li>Zero-downtime deploys via draining</li><li>Central place for TLS and rate limits</li></ul></div>
            <div><h3>Disadvantages</h3><ul><li>Another hop of latency</li><li>Can become a single point of failure</li><li>Sticky sessions can spread load unevenly</li></ul></div>
          </div>
        </section>
        <section id="real-world"><h2>Real-world example: an online store</h2>
          <TopicExample topic="real-world"/>
          <p>An online store runs three application servers behind an L7 load balancer. During a sale, the balancer distributes incoming requests across healthy servers, while auto-scaling adds instances as demand grows.</p>
          <p>If one server fails its health checks, it is removed from the pool. During a deployment, another server drains existing requests before it is replaced. The balancer can also route <code>/api</code> and <code>/images</code> to different backend services when configured to do so.</p>
          <p>This design still depends on adequate capacity and redundancy in the load balancer, database, and other shared services.</p>
        </section>
        <section id="mistakes"><h2>Common mistakes</h2>
          <TopicExample topic="mistakes"/><ol className={styles.mistakes}>
          <li>Storing sessions in server memory, then relying on sticky sessions.</li>
          <li>Running deep health checks that fail when a shared dependency is slow.</li>
          <li>Forgetting connection draining, so deploys drop in-flight requests.</li>
        </ol><a className={styles.textLink} href="#interview">Review interview questions ↓</a></section>
        <section id="quiz" className={styles.quiz}><h2>Quiz and interview questions</h2>
          <TopicExample topic="quiz"/>
          <p>Check your understanding before exploring the interview questions below.</p>
          <details><summary>What happens when a backend fails its health checks?</summary><p>The load balancer can remove it from the eligible pool and send new traffic to other healthy backends. What happens to existing connections depends on the balancer and its configuration.</p></details>
          <details><summary>When might you choose L7 instead of L4?</summary><p>Choose L7 when you need application-aware routing, such as sending HTTP requests to different services based on their paths or headers.</p></details>
          <details><summary>Does adding a load balancer guarantee availability?</summary><p>No. The balancer, backends, entry point, and shared dependencies all need enough capacity and an appropriate failure-handling design.</p></details>
        </section>
      </article>
      <InterviewQuestions questions={questions}/>
      <SuggestedTopics slugs={["dns-architecture", "caching-fundamentals", "scalability-fundamentals", "high-availability"]}/>
    </div></div>
  </LessonOrbProvider></div></Shell>;
}
