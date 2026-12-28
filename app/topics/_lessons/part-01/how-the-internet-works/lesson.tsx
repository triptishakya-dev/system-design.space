import Image, { type StaticImageData } from "next/image";
import { type AcademyTopic, type TopicSlug } from "@/data/system-design-curriculum";
import { HomeChatbot } from "@/components/home-chatbot";
import { internetOrbLesson } from "@/data/orb-lessons";
import browserRendering from "@/public/lessons/how-the-internet-works/browser-rendering.webp";
import dnsResolution from "@/public/lessons/how-the-internet-works/dns-resolution.webp";
import packetRouting from "@/public/lessons/how-the-internet-works/packet-routing.webp";
import { TopicBreadcrumb } from "../../topic-breadcrumb";
import RequestJourney from "./request-journey";
import InterviewQuestions from "../../interview-questions";
import LessonContents from "../../lesson-contents";
import SuggestedTopics from "../../suggested-topics";
import LessonMedia from "./lesson-media";
import LessonOrb, { LessonOrbProvider } from "../../lesson-orb";
import LessonArticleCards from "../../lesson-article-cards";
import { watchVideo } from "./media";
import { questions } from "./questions";
import styles from "../../lesson.module.css";
import illustration from "./lesson-illustrations.module.css";

const sections = [
  ["request-journey", "Request journey"],
  ["reels", "Video and reels"],
  ["orb-guide", "Ask ORB"],
  ["article", "From address bar to web page"],
  ["address", "The URL and DNS"],
  ["routing", "IP and routing"],
  ["connection", "TCP, UDP, and TLS"],
  ["http", "The HTTP exchange"],
  ["rendering", "Rendering and repeat visits"],
  ["interview", "Interview questions"],
  ["suggested", "Suggested topics"],
] as const;

const suggested = ["dns-architecture", "networking-fundamentals", "load-balancing"] satisfies TopicSlug[];

function LessonDiagram({ id, src, alt, caption }: {
  id: string;
  src: StaticImageData;
  alt: string;
  caption: string;
}) {
  return <figure id={id} className={illustration.figure}>
    <Image src={src} alt={alt}
      sizes="(max-width: 540px) calc(100vw - 28px), (max-width: 780px) 90vw, (max-width: 1120px) calc(84vw - 190px), 740px" />
    <figcaption>{caption}</figcaption>
  </figure>;
}

export default function InternetLesson({ topic }: { topic: AcademyTopic }) {
  return <div className={`lesson-page ${styles.page}`}><LessonOrbProvider lessonId={internetOrbLesson.id}>
    <div className={styles.hero}>
      <div className={styles.wrap}>
        <TopicBreadcrumb topic={topic} />
        <header className={styles.intro}>
          <h1>{topic.title}</h1>
          <p>Type an address and press Enter. Follow what your browser does to turn that address into a page, and see where the journey can take a different path.</p>
        </header>
        <RequestJourney />
        <LessonMedia />
        <LessonOrb guideId="orb-guide" title="Ask ORB about the request journey"
          description="Walk through a request together, or ask why a step behaves differently when you switch scenarios." />
        <HomeChatbot />
      </div>
    </div>

    <div className={`${styles.wrap} ${styles.readingLayout}`}>
      <LessonContents sections={sections} />
      <div>
        <article id="article" className={styles.article} aria-labelledby="article-title">
          <h2 id="article-title">From address bar to web page</h2>
          <p>The internet is a network of networks. Your home or mobile network connects to an internet provider, which exchanges traffic with other networks. The web runs on top of that infrastructure. Your browser uses Hypertext Transfer Protocol (HTTP), the rules for requesting and delivering web resources, to ask for a document.</p>
          <p>For example, after you type google.com, the browser resolves the name, connects to a suitable endpoint, requests the page, and renders the response and its resources; caches and existing connections can skip some steps. Each part of a fresh visit answers a different question. The Domain Name System (DNS) looks up an address for the site’s name. Internet Protocol (IP) gives each packet a destination address, and routers use it to move the packet toward the site. The transport carries data between programs, and Transport Layer Security (TLS) encrypts the conversation and helps the browser verify the server’s identity. HTTP gives the data meaning, such as a request for the home page. Finally, the browser turns the response and its linked resources into something you can see and use.</p>
          <p>The request journey above follows one simplified fresh visit. Real browsers often do work in parallel, reuse connections, and serve resources from a cache. Understanding the fresh path makes it easier to see which parts a repeat visit can skip.</p>

          <section id="address">
            <h3>1. Read the URL and find the address</h3>
            <h4>Which parts of the URL go where?</h4>
            <p>Consider <code>https://example.com/guides?level=beginner#dns</code>. The browser separates the scheme, hostname, path, query string, and fragment. Each has a different job.</p>
            <ul>
              <li><code>https</code> tells the browser to use HTTP over a secure connection. HTTPS defaults to port 443 when the URL omits a port.</li>
              <li><code>example.com</code> names the host. This is the name the browser needs to resolve and later verify when setting up TLS.</li>
              <li><code>/guides?level=beginner</code> identifies what the browser asks the HTTP server for. The application can use the query string to choose which guides to present.</li>
              <li><code>#dns</code> is a client-side fragment. Once the document is available, the browser can jump to the matching heading. The HTTP request leaves the fragment out.</li>
            </ul>

            <p>IP addresses identify network interfaces so packets can be routed to them. IPv4 uses 32-bit addresses, commonly written as four decimal numbers; IPv6 uses 128-bit addresses, written in hexadecimal groups, and provides a much larger address space. A domain name is easier for people to use and can point to different addresses as a service changes.</p>
            <h4>Follow a DNS cache miss</h4>
            <p>The browser first needs an address it can connect to. A browser or operating-system cache may already hold a usable answer. On a local miss, the browser or OS asks a recursive resolver. The resolver often has an answer from a previous lookup. When it has to start from scratch for <code>example.com</code>, the exchange works in four stages.</p>
            <ol>
              <li>A root name server points the resolver toward the name servers for the <code>.com</code> top-level domain.</li>
              <li>A <code>.com</code> name server tells the resolver which authoritative name servers handle <code>example.com</code>.</li>
              <li>An authoritative server answers with records for the name. An <code>A</code> record carries an IPv4 address and an <code>AAAA</code> record carries an IPv6 address. A name can have several addresses, and an alias can require a lookup of another name.</li>
              <li>The resolver returns the result and may save it for its remaining time to live (TTL). Later queries can reuse the answer until it expires.</li>
            </ol>
            <LessonDiagram id="dns-resolution-diagram" src={dnsResolution}
              alt="The browser asks a resolver for an IP address. The resolver follows referrals from the root and .com servers, gets the address from the authoritative server, and returns it to the browser."
              caption="The first panel shows the full browser-to-resolver exchange. On a cache miss, the resolver completes the other three exchanges before returning the address." />
            <p>DNS delegates responsibility in stages. The root can direct a resolver toward <code>.com</code> without storing the addresses for all <code>.com</code> sites. Resolvers can cache referrals too, so a cache miss for one address often starts partway down the chain. TTL also affects deployments. After an address changes, a resolver with a fresh old answer can keep returning it until it expires.</p>

            <h4>Tell a missing name from other failures</h4>
            <p><code>NXDOMAIN</code> reports that the queried name does not exist in DNS. A resolver may also say the name exists but has no record of the requested type. A timeout means the resolver or client waited without getting an answer in time. If the browser ends up with no usable address and no existing connection, the navigation cannot reach the server.</p>
            <p>Use <strong>Name not found</strong> in the simulator to stop the journey at DNS. Compare it with <strong>DNS cached</strong>, which moves directly from the saved address to routing. An HTTP <code>404</code> happens later, after the browser has reached an HTTP server that could not find the resource.</p>
            <p className={styles.source}>Further reading <a href="https://www.cloudflare.com/learning/dns/dns-server-types/">DNS server roles</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment">URI fragments</a> · <a href="https://www.rfc-editor.org/info/rfc9520/">DNS resolution failures</a></p>
          </section>

          <LessonArticleCards video={watchVideo} orb={{
            guideId: "internet-article-orb",
            title: "Ask ORB about the QUIC path",
            description: "Compare TCP and QUIC, and see what HTTP/3 changes about connection setup and packet loss.",
          }}>
            <section id="routing">
              <h3>2. Send packets through a network of networks</h3>
              <LessonDiagram id="packet-routing-diagram" src={packetRouting}
                alt="A packet travels from a laptop to its home gateway, then through routers in the access provider, a transit network, and the server network before reaching the server."
                caption="An example outbound path. Each router uses the destination IP address and its own forwarding table to choose the next hop." />
              <h4>From your device to the next router</h4>
              <p>A request is carried in packets. Each IP packet contains a source address and destination address plus data from a higher layer. Your operating system checks its own routing table. A destination on the local network may be reachable directly. For a typical remote address, it sends the packet over Wi-Fi or Ethernet to the default gateway, often your home router.</p>
              <p>The packet includes the remote destination IP even though the local network delivers its frame to the gateway. This distinction repeats on every link. Link-layer delivery gets a packet to the next device, and IP forwarding takes it toward the final destination. On a typical IPv4 home network, the gateway may also translate a private source address and port to a public address and remember how to deliver the reply.</p>

              <h4>How routers choose where to send a packet</h4>
              <p>A router compares the destination to groups of addresses called prefixes. It usually uses the most specific matching entry to choose an outgoing interface and next hop. For example, a route for <code>192.0.2.0/24</code> covers a narrower range than a default route and takes precedence for a packet to <code>192.0.2.10</code>. Each router repeats the decision based on its own forwarding table.</p>
              <p>Across providers, independently administered networks exchange reachability information using Border Gateway Protocol (BGP). This helps them decide which networks can carry packets toward an address range. Routes can change with policy, outages, or maintenance, and the response can take a different path from the request.</p>
              <p>IP offers best-effort delivery. A busy router may put a packet in a queue, and a full queue can drop it. A lifetime counter called TTL in IPv4 or Hop Limit in IPv6 decreases as routers forward the packet. If it runs out, the router discards the packet, which prevents a forwarding loop from circulating it indefinitely. The transport above IP decides how to handle missing data.</p>

              <h4>Which server receives the request?</h4>
              <p>The destination address might belong to a content delivery network (CDN) edge or a load balancer. A CDN edge can return a cached response quickly or fetch it from the origin that owns the content. A load balancer can hand the request to one of several healthy application servers. The browser may see only the public endpoint even when the request travels through several services behind it.</p>
              <p>IP addresses get the packet to the endpoint. Transport ports help the endpoint hand the data to the right process or connection. A browser typically uses a temporary local port and connects to the server’s HTTPS port 443. Several hostnames can share one IP address and port. TLS and HTTP provide the hostname information needed to serve the right site.</p>
              <p className={styles.source}>Further reading <a href="https://www.cloudflare.com/learning/network-layer/what-is-routing/">IP routing and routing protocols</a></p>
            </section>

            <section id="connection">
              <h3>3. Open a connection and make it secure</h3>
              <h4>TCP makes an ordered stream</h4>
              <p>HTTPS over HTTP/1.1 or HTTP/2 typically uses TCP. If the browser has no suitable connection to reuse, it starts one with a three-way handshake.</p>
              <ol>
                <li>The browser sends <code>SYN</code> with its initial sequence number.</li>
                <li>The server sends <code>SYN-ACK</code>, acknowledging the browser’s number and offering its own.</li>
                <li>The browser sends <code>ACK</code> to acknowledge the server’s number. Both sides can now track the sequence of bytes in each direction.</li>
              </ol>
              <p>TCP uses sequence numbers and acknowledgments to track received bytes. If a segment goes missing, the sender can retransmit the missing data. The receiving application reads bytes in order. Flow control keeps a sender from overwhelming the receiver’s buffer, and congestion control adjusts the sending rate to conditions on the network. These are separate limits.</p>

              <h4>TLS makes the conversation private and authentic</h4>
              <p>After opening TCP, the browser and server perform the TLS handshake. The browser advertises capabilities, usually indicates the hostname so a shared endpoint can present the right certificate, and can offer application protocols such as HTTP/2 and HTTP/1.1. The server proves it controls the key for its certificate, and the browser checks that the certificate applies to the hostname, is valid for the current time, and chains to a trusted issuer. The peers establish the keys they will use to encrypt and authenticate application data.</p>
              <p>HTTPS protects request and response contents between the browser and the TLS endpoint. An observer along the route can still see the IP addresses, traffic sizes, and timing. The TLS endpoint might be a CDN or a load balancer. If it forwards the request to an origin over TLS, that upstream connection has its own security settings. A certificate error is a failure at this stage, before a normal HTTP request is sent.</p>

              <h4>HTTP/3 takes the QUIC path</h4>
              <p>UDP sends individual datagrams without a connection handshake or built-in guarantees about order and delivery. HTTP/3 uses QUIC, which runs over UDP and adds its own connection establishment, acknowledgments, loss recovery, congestion control, and reliable streams. QUIC incorporates TLS 1.3 into setup, so a new connection can establish transport and security together.</p>
              <p>HTTP/2 can carry several requests on one connection, but all of its streams share TCP’s ordered bytes. A lost TCP segment can stall later bytes even if they belong to another HTTP/2 stream. With HTTP/3, QUIC delivers stream data independently. Missing data on one stream can delay that stream while others with available data continue. Congestion still affects the connection as a whole.</p>
              <p>Switch between <strong>HTTP/2</strong> and <strong>HTTP/3</strong> on the simulator’s Connect step. Both paths produce a secure HTTP conversation. What changes is how the connection is established and how its data gets delivered.</p>
              <p className={styles.source}>Further reading <a href="https://www.rfc-editor.org/rfc/rfc9293.html">TCP</a> · <a href="https://www.rfc-editor.org/rfc/rfc8446.html">TLS 1.3</a> · <a href="https://www.rfc-editor.org/rfc/rfc9000.html">QUIC</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Evolution_of_HTTP">Evolution of HTTP</a></p>
            </section>

          </LessonArticleCards>

          <section id="http">
            <h3>4. Exchange an HTTP request and response</h3>
            <h4>What the browser asks for</h4>
            <p>An HTTP request combines a method, a target, headers, and sometimes a body. <code>GET /</code> asks to retrieve the home page. A form submission may use <code>POST</code> and send the form data in the body. The method tells the receiver what the browser wants to do, the target tells it which resource to act on, and the headers carry information about the request.</p>
            <p>In the example below, <code>Host</code> lets the endpoint distinguish between sites served from the same address. <code>Accept</code> says which response formats the browser understands. A real request can also carry a cookie for a session, advertise supported compression, or include a validator for a resource the browser already has.</p>
            <div className={styles.exchange}>
              <div><h4>Browser request</h4><pre>{`GET / HTTP/1.1
Host: example.com
Accept: text/html`}</pre></div>
              <div><h4>Server response</h4><pre>{`HTTP/1.1 200 OK
Content-Type: text/html
Cache-Control: max-age=60`}</pre></div>
            </div>
            <p>The example shows the start of each message in HTTP/1.1 form. HTTP/2 and HTTP/3 use frames and compress headers. The method, target, status, and header fields still describe the same exchange.</p>

            <h4>How a server decides what to send</h4>
            <p>An edge might have a fresh copy of the page. On a cache miss, it may forward the request to an origin. The origin can serve a file directly or call application code. For a personalized page, that code might read session information, query a database, generate HTML, and return it. A single network request as seen by the browser can involve several server-side operations.</p>
            <p>The response starts with a status. Its headers describe details such as media type, compression, redirects, and cache policy. A body can carry HTML, JSON, an image, or another representation. Here <code>Content-Type: text/html</code> tells the browser to interpret the body as HTML, and <code>Cache-Control: max-age=60</code> gives that response a freshness lifetime of 60 seconds.</p>
            <ul>
              <li><code>200 OK</code> means this request succeeded. An HTML navigation will typically receive a document in the body.</li>
              <li><code>301</code> and <code>302</code> can point to another URL using the <code>Location</code> header. Following that redirect starts another request and may require a different DNS lookup or connection.</li>
              <li><code>404 Not Found</code> means an HTTP server answered but could not find the requested resource. A typo in the path can produce this even when the hostname resolves correctly.</li>
              <li><code>5xx</code> indicates that a server or intermediary encountered a problem. A <code>503</code>, for example, can mean the service is temporarily unavailable.</li>
            </ul>
            <p className={styles.source}>Further reading <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages">HTTP message structure</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status">HTTP status codes</a></p>
          </section>

          <section id="rendering">
            <h3>5. Build the page and reuse earlier work</h3>
            <h4>Turn the response into pixels</h4>
            <p>The browser can begin reading the HTML while the rest is still downloading. It parses markup into the Document Object Model (DOM), a tree representing the page’s elements and text. As it finds references to CSS, JavaScript, fonts, and images, it schedules additional requests. Some of those files can come from the same connection and others may require a different host.</p>
            <ol>
              <li><strong>Compute styles.</strong> The browser parses stylesheets and determines which CSS declarations apply to each element. A stylesheet needed for the first paint can delay visible output while it downloads.</li>
              <li><strong>Calculate layout.</strong> Using styles, the viewport, and measurements such as text size, the browser assigns sizes and positions to visible elements.</li>
              <li><strong>Paint and composite.</strong> The browser determines how to draw text, borders, and other visual details, then combines the rendered layers. At this point the user can see page content.</li>
              <li><strong>Update the page.</strong> Code, additional data, images, and fonts can arrive later. A script can change the DOM, and a late image without reserved dimensions can change layout. The browser can repeat the affected parts of rendering.</li>
            </ol>
            <LessonDiagram id="browser-rendering-diagram" src={browserRendering}
              alt="Four panels show the browser parsing HTML into a document tree, applying CSS styles, calculating the size and position of boxes, and painting the visible page."
              caption="Styles determine how elements look. Layout gives visible elements a size and position, and painting draws those elements on screen." />
            <p>Select <strong>Render</strong> in the simulator to see the result on the browser side. The preview represents the point when the browser has drawn the page. In a real browser, visible text can arrive while some images are still loading or JavaScript is still preparing interactive controls.</p>

            <h4>Why a second visit can be faster</h4>
            <ul>
              <li><strong>DNS cache.</strong> A fresh address saves a lookup. The browser still needs a connection and a response unless it can reuse those too.</li>
              <li><strong>Connection reuse.</strong> An open compatible connection saves transport and TLS setup. HTTP/2 and HTTP/3 can carry several requests on independent HTTP streams over one connection.</li>
              <li><strong>HTTP cache.</strong> A fresh saved response can be used immediately. If it needs revalidation and has an <code>ETag</code>, the browser can send <code>If-None-Match</code> with that value. The server can reply <code>304 Not Modified</code> if it still matches, letting the browser reuse the saved body after one exchange.</li>
              <li><strong>CDN cache.</strong> The browser still reaches the network, but a nearby edge can return stored content without waiting for the origin. This can help on a first visit as well.</li>
            </ul>
            <p>Cache policy depends on what the resource contains. A versioned stylesheet can stay fresh for a long time because an update gets a new URL. A frequently changing page may instead be stored with <code>no-cache</code>, which requires validation before reuse. <code>no-store</code> tells caches to avoid storing the response.</p>

            <h4>Find where a page is spending time</h4>
            <p>Open the browser’s Network panel, reload, and select the main document. The Timing view can show how long name resolution and connection setup took, how long the browser waited for the first response byte, and how long the download took. A connection already in use may skip the setup phases. Compare normal reloads with the HTTP cache disabled to see which assets depend on cached responses.</p>
            <p>Time to first byte includes the wait for the first response data. A long wait could include network latency, CDN or proxy work, or origin processing. Server traces can tell you how much of it was spent in the application. If the response arrives quickly but the page still feels slow, the browser’s Performance panel can reveal time spent loading critical resources, running JavaScript, or doing layout and paint.</p>
            <p className={styles.takeaway}><strong>When a page feels slow, locate the wait.</strong> A long DNS lookup, a slow application, and a costly render can all feel like the same pause to a reader. Each needs a different fix.</p>
            <p className={styles.source}>Further reading <a href="https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path">Critical rendering path</a> · <a href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching">HTTP caching</a> · <a href="https://developer.chrome.com/docs/devtools/network/reference#timing-explanation">Browser network timings</a></p>
          </section>
        </article>

        <InterviewQuestions questions={questions} />

        <SuggestedTopics slugs={suggested} />
      </div>
    </div>
  </LessonOrbProvider></div>;
}
