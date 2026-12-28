import { site } from "@/data/site";
import { introductionOrbLesson, clientServerOrbLesson, dnsOrbLesson, internetOrbLesson, reverseProxyOrbLesson, loadBalancingOrbLesson, orbLessons, type OrbLesson } from "@/data/orb-lessons";

const MAX_MESSAGE_LENGTH = 1_200;
const MAX_ASSISTANT_MESSAGE_LENGTH = 6_000;
const MAX_HISTORY = 12;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 15;

type ChatMessage = { role: "user" | "assistant"; content: string };
type RateEntry = { count: number; resetAt: number };

const rateEntries = new Map<string, RateEntry>();

function limited(ip: string) {
  const now = Date.now();
  const entry = rateEntries.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateEntries.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    if (rateEntries.size > 1_000) {
      for (const [key, value] of rateEntries) if (value.resetAt <= now) rateEntries.delete(key);
    }
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
}

function localReply(question: string) {
  const q = question.toLowerCase();
  if (/(redis|cache|caching|stampede)/.test(q)) {
    return "A cache keeps frequently requested data close to the application so you avoid a database read on every request. Start with a clear cache-aside flow: read Redis, fall back to the source of truth on a miss, then populate the cache with a TTL. Watch invalidation, hot keys, and stampedes; use jittered TTLs or request coalescing when many callers can miss at once.\n\nA useful next step is to estimate the hit rate and the load that still reaches your database.";
  }
  if (/(load balanc|round.?robin|least connection|health check)/.test(q)) {
    return "A load balancer gives clients one stable entry point and spreads requests across healthy backends. For stateless HTTP services, round-robin is simple; least-connections can help when request durations vary. Add health checks, connection draining, and clear timeout behavior so unhealthy instances stop receiving traffic safely.\n\nThe main trade-off is routing simplicity versus how much live backend state the balancer needs to track.";
  }
  if (/(rate limit|token bucket|leaky bucket|quota)/.test(q)) {
    return "For an API rate limiter, define the key first (user, API key, or IP), then choose the behavior you need. A token bucket allows short bursts while enforcing a long-term average. Store bucket state centrally when requests can land on multiple application instances, and decide how the system behaves if that store is unavailable.\n\nFor a first design, cover the algorithm, atomic updates, distributed consistency, and the 429 response with a Retry-After value.";
  }
  if (/(shard|partition|consistent hash)/.test(q)) {
    return "Sharding splits a dataset across multiple storage nodes so capacity and throughput can grow horizontally. Pick a partition key that distributes load evenly and keeps common queries targeted. Plan for hot partitions, rebalancing, cross-shard queries, and how you preserve ordering or transactions when data spans shards.\n\nConsistent hashing can reduce how many keys move when nodes are added or removed.";
  }
  if (/(interview|system design|design .*system|where (do|should) i start)/.test(q)) {
    return "A solid system design answer is a sequence of decisions: clarify functional and non-functional requirements, estimate scale, define APIs and data models, draw the main request flow, then go deeper on the largest bottleneck. Close by discussing failures, observability, and the trade-offs you chose.\n\nTry stating your availability and latency goals first; they will guide the rest of the design.";
  }
  return "I can help reason through system design, algorithms, caching, load balancing, databases, and interview preparation. In this preview I use a small set of focused engineering guides; configure the server-side OPENAI_API_KEY to enable open-ended AI responses.\n\nTry asking: “When should I use Redis?”, “How does a load balancer handle unhealthy servers?”, or “How do I structure a system design interview answer?”";
}

function internetLessonReply(question: string) {
  const q = question.toLowerCase();
  if (/can(?:not|'t) find|nxdomain|name not found|name does not exist/.test(q)) {
    return "If DNS replies NXDOMAIN, the resolver is saying the hostname does not exist. With no usable address, the browser cannot reach the site to send an HTTP request. An HTTP 404 happens later, after a server has received a request. Try Name not found in the simulator to see where the journey stops.";
  }
  if (/parts of a url|url.*(?:scheme|fragment)/.test(q)) {
    return "In https://example.com/docs?topic=dns#cache, https is the scheme, example.com is the hostname, /docs is the path, and topic=dns is the query. The browser uses the hostname to find the server and sends the path and query in the HTTP request. The fragment, #cache, stays in the browser and can point to a section on the page.";
  }
  if (/dns.*cach|cach.*dns/.test(q)) {
    return "A fresh DNS cache entry lets the browser or operating system reuse an IP address without a new lookup. An expired entry normally needs refreshing. DNS caching saves the lookup step. The browser may still need a connection and must retrieve any resources it cannot reuse. Try DNS cached in the simulator.";
  }
  if (/routers?|forward packets|next hop/.test(q)) {
    return "A router reads the destination IP address and checks its forwarding table for the most specific matching address range. It sends the packet to the next hop on that route. Each router makes its own decision, and the reply can take a different path back.";
  }
  if (/tcp.*handshake|three-way handshake/.test(q)) {
    return "The client sends SYN to propose a TCP connection. The server replies SYN-ACK, and the client answers with ACK. These messages establish the connection and agree on starting sequence numbers. For HTTPS over TCP, a TLS handshake then establishes encryption and authenticates the server.";
  }
  if (/packet.*(?:lost|loss)|retransmi/.test(q)) {
    return "IP does not promise delivery. TCP uses acknowledgments and retransmits data it detects as missing. QUIC also detects loss and retransmits the needed stream data, while UDP alone offers no retransmission. Loss can add delay even when a reliable transport recovers successfully.";
  }
  if (/quic|http[ /-]?(?:2|3)|tcp|udp/.test(q)) {
    return "HTTP/2 on HTTPS normally runs over TCP and TLS. TCP sets up a reliable byte stream and TLS authenticates the server and encrypts the conversation. HTTP/3 uses QUIC over UDP. QUIC integrates TLS and handles reliable delivery separately for each stream, so a loss on one stream need not block delivery on another. Try switching the Protocol control on the Connect step.";
  }
  if (/dns|resolver|hostname/.test(q)) {
    return "DNS looks up records for a hostname such as example.com. A recursive resolver checks its cache, and if needed follows referrals from the root to the authoritative server. When it returns an IP address, the browser can connect. In the DNS cached scenario, the browser already has a fresh answer, so it skips asking the resolver.";
  }
  if (/tls|https|certificate/.test(q)) {
    return "HTTPS uses TLS to protect the HTTP exchange. The browser checks the server’s certificate for the hostname, and the peers establish keys that encrypt traffic and reveal tampering. If certificate checks fail, the browser can stop before sending a normal HTTP request.";
  }
  if (/status codes?|\b(?:200|301|404|500)\b/.test(q)) {
    return "HTTP status codes describe the result of the request. A 200 means the server returned a successful response. A 3xx can redirect the browser or let it reuse cached content. A 404 means the requested resource was not found, and a 5xx usually means the server could not complete the request.";
  }
  if (/html|visible page|render|paint/.test(q)) {
    return "The browser turns HTML into a document tree and combines it with styles from CSS. It calculates sizes and positions, then paints the visible result. It can discover more resources while parsing, and scripts may update the document after the first paint. Select Render in the simulator to see the browser preview.";
  }
  if (/repeat visit|return visit|reload|http cache/.test(q)) {
    return "Several shortcuts can help a repeat visit. A cached DNS answer avoids a lookup, an open connection avoids some setup, and a fresh HTTP cache entry can avoid downloading a resource. If the browser revalidates a resource and gets 304 Not Modified, it can reuse the body it already has.";
  }
  if (/slow|latency|timing|waterfall/.test(q)) {
    return "Open the browser’s Network panel, select the document request, and inspect its Timing tab. Compare DNS lookup, connection and TLS setup, waiting for the first byte, and content download. If the response arrived quickly but the page appeared late, inspect rendering and scripts in the Performance panel.";
  }
  if (/browser|request|journey|render|web page|internet/.test(q)) {
    return "Start with a URL. The browser gets an IP address from DNS or a cached answer, then connects to that address and secures the connection. It sends an HTTP request for the resource. The response tells it the result and may contain HTML, which the browser parses before fetching CSS, scripts, and images. The browser calculates layout and paints the page. Use Play in the simulator to follow each step.";
  }
  return "In this lesson preview, I can walk through a browser request, explain a failed DNS lookup, or compare HTTP/2 and HTTP/3. Start with one of those questions or name a step from the simulator.";
}

const clientServerPreview = {
  "What happens if a book title is blank?": {
    match: /\b422\b|four (?:twenty two|two two)|blank|(?:empty|required|missing).*title|title.*(?:required|validat)|unprocessable/,
    reply: "In **Save a book**, the server can read the POST body, but an empty or whitespace-only title fails validation. It returns `422 Unprocessable Content` and does not write to storage. The browser can keep the form open, explain that a title is required, and let the reader try again with corrected input.",
  },
  "Why does a missing book return 404?": {
    match: /\b404\b|four (?:o|oh|zero) four|missing (?:book|item)|(?:book|item).*(?:not found|does not exist)/,
    reply: "In **Look up a missing book**, the server handles `GET /api/reading-list/items/999` and finds no matching record. It returns `404 Not Found` for that item. An empty list is a successful read of an existing collection, so it can return `200 OK` with `{ \"items\": [] }`.",
  },
  "How should the client handle a 503 response?": {
    match: /\b503\b|five (?:o|oh|zero) three|service (?:is )?unavailable|retry after/,
    reply: "In the simulator, `503 Service Unavailable` means the server received the request but cannot complete the read right now. The client can keep the current list visible, show the temporary error, and wait at least the `Retry-After` interval before trying the read again. Bound retries so repeated failures do not overwhelm the service.",
  },
  "How can a retry avoid saving the same book twice?": {
    match: /idempotenc|duplicat|(?:save|write|post).*twice|retr(?:y|ies).*(?:save|write|post)|response.*(?:lost|never arrives)/,
    reply: "A timeout can hide a successful write. If the client retries the POST, it can reuse an idempotency key for that save. The server records the key and result consistently with the write. A retry then returns the original saved item, including its ID, without creating a second book.",
  },
  "Should the browser cache my private reading list?": {
    match: /\bcach(?:e|ed|es|ing)\b|no store|store a response/,
    reply: "The simulator’s account-specific responses include `Cache-Control: no-store`. That instructs HTTP caches to avoid storing the response. The application can keep the current list in memory for the open view and refresh it when needed. Public book metadata can use a separate caching policy.",
  },
  "What makes an application server stateless?": {
    match: /stateless|stateful|local memory|sticky sessions?/,
    reply: "An instance is stateless when a different healthy instance can handle the next request using the information in that request and shared services. In the reading-list app, the cookie identifies a session in shared storage, and the database stores the books. Any instance can serve the list without having handled the login itself.",
  },
  "How does the server remember who signed in?": {
    match: /session|cookies?|signed? in|log(?:ged)? in|authenticat/,
    reply: "After sign-in, the server can create a session and send its opaque identifier in a cookie. The browser presents the cookie with later requests. The server looks up the session, checks that it is still valid, and uses the associated account and permissions to load the right reading list.",
  },
  "How does a load balancer help serve more readers?": {
    match: /load balanc|horizontal scal|vertical scal|scale.*(?:app|server)|multiple (?:instances|servers)|second server|health check/,
    reply: "A load balancer exposes one address for the reading-list app and sends requests to healthy application instances. Adding more instances helps when application work is the bottleneck. If every instance is waiting on the same database, adding another app server may increase the pressure on that database.",
  },
  "What do the client, server, and database each do?": {
    match: /front[ -]?end.*back[ -]?end|client.*server.*database|role.*(?:client|server)|differe.*client.*server/,
    reply: "The **client** displays the reading list and sends requests when the reader acts. The **application server** identifies the user, checks permissions, applies the rules, and formats the result. The **database** keeps saved books across sessions and devices. The application server acts as a client itself when it queries the database.",
  },
  "When should the app use GET or POST?": {
    match: /\bget\b.*\bpost\b|\bpost\b.*\bget\b|\b(?:get|post)(?: request| method)\b|(?:read|create) endpoint|\bpost api\b/,
    reply: "Use `GET /api/reading-list` to retrieve the list. Use `POST /api/reading-list/items` with a JSON title to ask the server to create a book. A successful GET in the simulator returns `200 OK`. A successful save returns `201 Created` and the new item’s ID.",
  },
  "How would you diagnose a slow reading-list request?": {
    match: /slow|latency|timing|bottleneck|trac(?:e|ing)|time to first byte|waterfall/,
    reply: "Start in the browser’s Network panel. Check the status and compare connection setup, waiting for the first response byte, and download time. If most of the wait is before the first byte, use a request ID to compare application processing and database timings. If the response is fast but the screen updates slowly, inspect work in the browser.",
  },
  "What happens when I open my reading list?": {
    match: /open.*reading list|reading list.*(?:flow|journey)|request.*response|load.*(?:list|books)|\bget api reading list\b|\b(?:headers?|request body|response body)\b/,
    reply: "The browser sends `GET /api/reading-list` with headers, including a session cookie. The server verifies the user and reads that account’s saved books. It sends a status, response headers, and a JSON body. In the simulator, select **Handle** to see the storage read and **Update** to see the client show the books.",
  },
} satisfies Record<(typeof clientServerOrbLesson.starters)[number], { match: RegExp; reply: string }>;

function normalizeLessonQuestion(question: string) {
  return question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const clientServerAnswers = new Map(Object.entries(clientServerPreview).map(([question, { reply }]) =>
  [normalizeLessonQuestion(question), reply] as const,
));
const clientServerTopics = Object.values(clientServerPreview);

function clientServerLessonReply(question: string) {
  const normalized = normalizeLessonQuestion(question);
  return clientServerAnswers.get(normalized) ?? clientServerTopics.find(({ match }) => match.test(normalized))?.reply ??
    "In this Client-Server Architecture preview, try a reading-list question about client and server roles, GET and POST, login sessions, or a 404 or 503 response. You can also ask how a load balancer routes requests or how to retry a save without creating a duplicate.";
}

const loadBalancingPreview = {
  "How does the load balancing diagram route a request?": {
    match: /diagram|app [123]|route (?:a|the) request/,
    reply: "Clients connect to the Layer 7 balancer on port 443. It terminates TLS, reads the HTTP request, and chooses an eligible backend. In the diagram, app-1 and app-2 are healthy. If it uses least connections, app-2 is the next pick because it has nine open connections and app-1 has twelve. App-3 failed its health check and receives no new requests.",
  },
  "When should I choose L4 over L7?": {
    match: /\bl[47]\b|layer [47]|transport layer|application layer|tls passthrough/,
    reply: "Use **Layer 4** when the balancer can choose a backend using connection data such as IP addresses and ports. That fits raw TCP or UDP and TLS passthrough. Use **Layer 7** when backend selection depends on HTTP details such as a host, path, or header. It gives you more control over routing and adds HTTP parsing work.",
  },
  "When does least connections beat round robin?": {
    match: /least connect|round robin|weighted round|algorithm/,
    reply: "**Round robin** sends work to eligible servers in turn and is a useful starting point when work and capacity are similar. **Weighted round robin** assigns more turns to servers with more capacity. **Least connections** uses the number of open connections as a load signal, which can help when connections last for very different lengths of time.",
  },
  "What do active and passive health checks do?": {
    match: /^(?!.*(?:cascad|eject|shared dependency)).*(?:health checks?|unhealthy|healthz|passive checks?)/,
    reply: "**Active checks** send periodic probes, for example to a shallow readiness endpoint. **Passive checks** observe errors or timeouts on real traffic. Configure how many failures make a backend ineligible and how it recovers. If a shared dependency slows down, a deep health check can cause the balancer to eject otherwise functioning backends together.",
  },
  "How can health checks cause a cascading failure?": {
    match: /cascad|eject|shared dependency/,
    reply: "A slow shared dependency can make many backends fail a deep health check together. Ejecting those backends shifts their traffic to the few remaining ones, which can overload and fail as well. Use shallow readiness checks where appropriate, limit simultaneous ejections if supported, and keep enough headroom for a failure.",
  },
  "How do I make the load balancer highly available?": {
    match: /high(?:ly)? availab|failover|single point|zones?|floating ip|balancer (?:fails|down)/,
    reply: "Run redundant balancers behind a health-checked failover address, or use a managed balancer spread across availability zones. Give the remaining nodes enough capacity to accept diverted traffic. Test both balancer and backend failures, and check what happens to long-lived connections that need to reconnect.",
  },
  "How does consistent hashing affect backend choice?": {
    match: /hash|affinity|sticky|local cache/,
    reply: "Hash a stable key, such as a session ID, to select a backend. That can improve cache locality. Consistent hashing limits how many keys move when a backend joins or leaves. Check for hot keys and uneven load, and design the application so it can recover when sessions move.",
  },
  "How does connection draining protect a deployment?": {
    match: /drain|in flight|deploy/,
    reply: "Mark the old backend as draining so it receives no new work. Give existing requests or connections time to finish before removing the backend, with a deadline for connections that stay open. During a rolling deploy, keep enough healthy capacity to serve new traffic while each instance drains.",
  },
  "How do I balance a million WebSocket connections?": {
    match: /websockets?|long lived|million|\b1m\b|reconnect/,
    reply: "Size balancers and backends for open connections, memory, file descriptors, and bandwidth. Spread connection capacity across zones. Use a policy such as least connections for new sockets, drain during deploys, and align heartbeat and idle timeout settings. Use backoff with jitter so a failure does not make every client reconnect at once.",
  },
  "Why do systems use a load balancer?": {
    match: /load balanc/,
    reply: "A load balancer gives clients one address and distributes work across healthy backends. This lets you add capacity behind the same address and keep serving new requests when a backend is removed. The balancer adds another hop, and it needs enough capacity and redundancy to avoid becoming a bottleneck itself.",
  },
} satisfies Record<(typeof loadBalancingOrbLesson.starters)[number], { match: RegExp; reply: string }>;

const loadBalancingAnswers = new Map(Object.entries(loadBalancingPreview).map(([question, { reply }]) =>
  [normalizeLessonQuestion(question), reply] as const,
));
const loadBalancingTopics = Object.values(loadBalancingPreview);

function loadBalancingLessonReply(question: string) {
  const normalized = normalizeLessonQuestion(question);
  return loadBalancingAnswers.get(normalized) ?? loadBalancingTopics.find(({ match }) => match.test(normalized))?.reply ??
    "In this Load Balancing preview, I can trace a request in the diagram, compare Layer 4 and Layer 7, or explain routing algorithms, health checks, and failover. Choose a suggested question or name a balancing decision you want to explore.";
}

function dnsLessonReply(question: string) {
  const q = question.toLowerCase();
  if (/dnssec|encrypted|https|tls/.test(q)) return "DNSSEC lets a validating resolver verify signed DNS data through a chain of trust. DNS over HTTPS or TLS encrypts the connection to the resolver; it does not itself validate DNSSEC or hide queries from that resolver.";
  if (/nxdomain|timeout|fail|missing/.test(q)) return "NXDOMAIN says the queried name does not exist. A timeout means an answer did not arrive in time; an existing name without the requested type can return NODATA. Try the Name not found and Resolver timeout scenarios.";
  if (/cname|alias/.test(q)) return "A CNAME makes one name an alias for another name. The resolver follows the alias and obtains the target's requested record, using cached information or further queries as needed.";
  if (/cache|ttl|change/.test(q)) return "A resolver can reuse a fresh cached answer until its remaining TTL expires. A record change does not erase existing caches; try Cached answer, Expired TTL, and Record change in the journey.";
  return "A client asks a recursive resolver for a name and record type. On a cache miss, the resolver can follow referrals from root to TLD to the domain's authoritative server, then return and cache the answer. Try the lookup journey above.";
}

function reverseProxyLessonReply(question: string) {
  const q = question.toLowerCase();
  if (/forwarded|client ip|headers|trust/.test(q)) return "Forwarding headers can carry the original client address or scheme, but applications should trust them only from configured proxy hops. A directly exposed proxy can overwrite untrusted client-supplied values; a proxy chain needs an explicit trust policy.";
  if (/cache/.test(q)) return "A proxy can reuse a fresh matching cached response or forward a miss to the backend. Respect cache keys, freshness, authorization, and cookies; do not share personalized responses between users.";
  if (/tls|https|encrypt/.test(q)) return "TLS termination ends the client TLS connection at the proxy. The connection to the backend is a separate hop and needs its own TLS configuration and certificate validation if it must be encrypted.";
  if (/fail|error|timeout|retry/.test(q)) return "When an upstream fails, behavior depends on the configured health checks, timeouts, and retry policy. Retry only when the operation is safe to retry, and limit retry attempts to avoid adding load.";
  if (/path|host|rout/.test(q)) return "An HTTP reverse proxy can choose an upstream using configured host or path rules. For example, /api can route to an API service and /images to a separate image service; define a default and verify path rewriting.";
  return "A reverse proxy receives client requests on behalf of backend services and forwards them according to configured rules. Try the request journey to explore routing, caching, TLS, failures, WebSockets, and rate limits.";
}

function introductionLessonReply(question: string) {
  const q = question.toLowerCase();
  if (/cache|old price|stale/.test(q)) return "A cache can reuse a copy of product data and reduce database reads. If the stored price changes, the cached copy may stay old until a freshness or invalidation policy updates or removes it. Try Faster product browsing in the journey.";
  if (/single point|failure|fail|unavailable/.test(q)) return "A single point of failure is a component whose failure can stop a service. Two application servers can still rely on one database. A second instance can help only if routing detects failure and the remaining instance has capacity. Try A server fails.";
  if (/scal|traffic|many customers|busy|bottleneck/.test(q)) return "Scaling up gives an instance more resources; scaling out adds instances that can share work with routing. First measure the bottleneck: adding application servers may not help an overloaded shared database. Try A busy store.";
  if (/database|storage|store data/.test(q)) return "The grocery app uses a database to store and retrieve information such as products and orders. The application reads product records to answer requests and writes orders according to its business rules.";
  if (/client|server|request|diagram|step by step/.test(q)) return "The customer’s browser is the client. It requests a product from the application server. The server applies its rules and asks the database for the product; the database returns it, and the server responds so the browser can display it. Try View a product in the journey.";
  if (/requirement|functional|non-functional/.test(q)) return "A functional requirement says what the system must do, such as placing an order. A non-functional requirement describes a quality or constraint, such as a response-time target, security, or budget.";
  return "System design means deciding how a system’s parts, data, and interactions meet requirements, while considering cost, performance, security, and failures. In our grocery example, start with a client, application, and database, then explore what changes as the store grows.";
}

const lessonReplies: Record<OrbLesson, (question: string) => string> = {
  [introductionOrbLesson.id]: introductionLessonReply,
  [reverseProxyOrbLesson.id]: reverseProxyLessonReply,
  [dnsOrbLesson.id]: dnsLessonReply,
  [internetOrbLesson.id]: internetLessonReply,
  [clientServerOrbLesson.id]: clientServerLessonReply,
  [loadBalancingOrbLesson.id]: loadBalancingLessonReply,
};

const lessonContexts: Record<OrbLesson, string> = {
  [introductionOrbLesson.id]: "Use beginner-friendly explanations grounded in the hypothetical grocery app. Explain clients, application servers, databases, request-response, requirements, scaling, failure, caching, and trade-offs. The journey has View a product, A busy store, A server fails, Faster product browsing, and Choose requirements. The journey is illustrative; do not claim to see its current state or live measurements.",
  [reverseProxyOrbLesson.id]: "Keep answers tied to reverse proxy routing, TLS termination and upstream TLS, caching, trusted forwarding headers, WebSockets, and failure handling. The interactive journey uses simplified examples.",
  [dnsOrbLesson.id]: "Keep answers tied to DNS architecture, DNS records, caching and TTL, delegation, lookup failures, DNSSEC, encrypted DNS, and the lesson's interactive lookup scenarios.",
  [internetOrbLesson.id]: "When relevant, connect your answer to its request journey, DNS scenarios, HTTP/2 and HTTP/3 comparison, or rendering step.",
  [clientServerOrbLesson.id]: "When relevant, use the reading-list app to explain the client, application server, and database roles. Its simulator shows GET /api/reading-list, POST /api/reading-list/items with a book title, a 404 for a missing item, a 422 for a blank title, and a 503 with Retry-After. It also covers HTTP messages, cookies and sessions, caches, stateless servers, scaling, and safe retries.",
  [loadBalancingOrbLesson.id]: "Keep the answer tied to the Load Balancing lesson. It covers Layer 4 and Layer 7, round robin, least connections, consistent hashing, health checks, failover, and connection draining. Its diagram shows client HTTPS traffic arriving at a Layer 7 balancer that forwards requests to healthy app-1 or app-2 and skips app-3 after failed health checks. If a question is unrelated to the lesson, suggest a Load Balancing topic the learner can explore.",
};

export async function POST(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwardedFor || request.headers.get("x-real-ip") || "anonymous";
  if (limited(ip)) {
    return Response.json({ error: "You’ve sent several messages in a short time. Please wait a minute and try again." }, { status: 429, headers: { "Cache-Control": "no-store" } });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "That message could not be read. Please try again." }, { status: 400 });
  }

  const messages = (payload as { messages?: unknown })?.messages;
  const lessonId = (payload as { lesson?: unknown })?.lesson;
  const lesson = typeof lessonId === "string" && Object.hasOwn(orbLessons, lessonId)
    ? orbLessons[lessonId as OrbLesson] : undefined;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_HISTORY) {
    return Response.json({ error: "Send a message to start a conversation." }, { status: 400 });
  }

  const safeMessages: ChatMessage[] = [];
  for (const item of messages) {
    if (!item || typeof item !== "object") return Response.json({ error: "One of those messages was invalid." }, { status: 400 });
    const { role, content } = item as { role?: unknown; content?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof content !== "string" || !content.trim() || content.length > (role === "user" ? MAX_MESSAGE_LENGTH : MAX_ASSISTANT_MESSAGE_LENGTH)) {
      return Response.json({ error: role === "user" ? `Messages must be under ${MAX_MESSAGE_LENGTH} characters.` : "One of those messages was too long to continue." }, { status: 400 });
    }
    safeMessages.push({ role, content: content.trim() });
  }
  const latestUser = [...safeMessages].reverse().find((message) => message.role === "user");
  if (!latestUser) return Response.json({ error: "Send a question to get started." }, { status: 400 });

  const encoder = new TextEncoder();
  const event = (type: string, payload: unknown) => encoder.encode(`event: ${type}\ndata: ${JSON.stringify(payload)}\n\n`);
  const apiKey = process.env.OPENAI_API_KEY;
  const headers = { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" };

  if (!apiKey) {
    const reply = lesson ? lessonReplies[lesson.id](latestUser.content) : localReply(latestUser.content);
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(event("meta", { mode: "preview" }));
        // Chunk the preview at the source too, so the normal Fetch/SSE reader
        // exercises the same progressive rendering path as the provider stream.
        // These are genuine incremental stream events, not client-side reveal timers.
        const chunks = reply.match(/\S+\s*/g) || [reply];
        for (const text of chunks) controller.enqueue(event("delta", { text }));
        controller.enqueue(event("done", {}));
        controller.close();
      },
    });
    return new Response(stream, { headers });
  }

  const upstreamAbort = new AbortController();
  let timedOut = false;
  const abortUpstream = () => upstreamAbort.abort();
  if (request.signal.aborted) abortUpstream();
  else request.signal.addEventListener("abort", abortUpstream, { once: true });
  const timeoutId = setTimeout(() => { timedOut = true; abortUpstream(); }, 25_000);

  try {
    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.4,
        max_tokens: 650,
        stream: true,
        messages: [
          { role: "system", content: `You are ORB, the friendly system design and engineering learning assistant for ${site.name}. Give concise, practical explanations with concrete trade-offs. Use Markdown headings, lists, code, and links when helpful. If a question is outside software engineering, say so kindly and redirect to topics on ${site.name}.${lesson ? ` The learner opened ORB from the Academy lesson “${lesson.title}.” ${lessonContexts[lesson.id]}` : ""}` },
          ...safeMessages.slice(-8),
        ],
      }),
      signal: upstreamAbort.signal,
      cache: "no-store",
    });
    if (!upstream.ok || !upstream.body) {
      clearTimeout(timeoutId);
      request.signal.removeEventListener("abort", abortUpstream);
      const status = upstream.status === 429 ? 429 : 502;
      return Response.json({ error: status === 429 ? "ORB is busy right now. Please try again in a moment." : "ORB couldn’t start that response. Please try again." }, { status, headers: { "Cache-Control": "no-store" } });
    }

    const reader = upstream.body.getReader();
    const stream = new ReadableStream<Uint8Array>({
      async start(streamController) {
        const decoder = new TextDecoder();
        let buffer = "";
        let hasContent = false;
        let ended = false;
        streamController.enqueue(event("meta", { mode: "ai" }));

        const processLine = (line: string) => {
          if (!line.startsWith("data:")) return false;
          const data = line.slice(5).trim();
          if (data === "[DONE]") return true;
          if (!data) return false;
          const parsed = JSON.parse(data);
          if (parsed.error?.message) throw new Error("ORB couldn’t finish that response. Please try again.");
          const text = parsed.choices?.[0]?.delta?.content;
          if (typeof text === "string" && text) {
            hasContent = true;
            streamController.enqueue(event("delta", { text }));
          }
          return false;
        };

        try {
          while (!ended) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";
            for (const line of lines) {
              if (processLine(line.replace(/\r$/, ""))) { ended = true; break; }
            }
          }
          buffer += decoder.decode();
          if (buffer.trim()) processLine(buffer.replace(/\r$/, ""));
          if (!ended) throw new Error("The response stream ended early. Please retry.");
          if (!hasContent) throw new Error("ORB returned an empty response. Please try again.");
          if (!request.signal.aborted) {
            streamController.enqueue(event("done", {}));
            streamController.close();
          }
        } catch (error) {
          if (!request.signal.aborted) {
            const message = timedOut ? "ORB took too long to respond. Please retry." : error instanceof Error ? error.message : "ORB couldn’t finish that response. Please try again.";
            streamController.enqueue(event("error", { message }));
            streamController.close();
          }
        } finally {
          clearTimeout(timeoutId);
          request.signal.removeEventListener("abort", abortUpstream);
          reader.releaseLock();
        }
      },
      async cancel(reason) {
        upstreamAbort.abort();
        clearTimeout(timeoutId);
        request.signal.removeEventListener("abort", abortUpstream);
        await reader.cancel(reason).catch(() => undefined);
      },
    });
    return new Response(stream, { headers });
  } catch (error) {
    clearTimeout(timeoutId);
    request.signal.removeEventListener("abort", abortUpstream);
    const status = timedOut || upstreamAbort.signal.aborted ? 504 : 502;
    return Response.json({ error: error instanceof Error && error.name === "AbortError" ? "ORB took too long to respond. Please retry." : "ORB couldn’t connect right now. Please try again." }, { status, headers: { "Cache-Control": "no-store" } });
  }
}
