export const introductionOrbLesson = {
  id: "introduction-to-system-design",
  title: "Introduction to System Design",
  welcome: "Explore the grocery app, its building blocks, and the choices behind its design. Pick a question or ask your own.",
  starters: [
    "What is system design in simple words?",
    "What is the difference between a client and a server?",
    "Why does the grocery app need a database?",
    "What happens when many customers use the app?",
    "What is the difference between scaling up and scaling out?",
    "Why can a cache show an old price?",
    "What is a single point of failure?",
    "Can you explain the grocery request step by step?",
  ],
} as const;

export const internetOrbLesson = {
  id: "how-the-internet-works",
  title: "How the Internet Works",
  welcome: "Follow a request from the address bar to the finished page. Pick a question below or ask your own.",
  starters: [
    "Walk me through a browser request",
    "What do the parts of a URL mean?",
    "How does a DNS resolver find an IP address?",
    "What happens when DNS cannot find a name?",
    "What changes when a DNS answer is cached?",
    "How do routers forward packets?",
    "How do HTTP/2 and HTTP/3 connect?",
    "What happens during a TCP handshake?",
    "What happens when a packet gets lost?",
    "How does HTTPS protect the request?",
    "What do HTTP status codes tell my browser?",
    "How does HTML become a visible page?",
    "Why can a repeat visit load faster?",
    "How can I tell which step made a page slow?",
  ],
} as const;

export const clientServerOrbLesson = {
  id: "client-server-architecture",
  title: "Client-Server Architecture",
  welcome: "Follow the reading-list app from a browser click to a server response. Pick a question below or ask your own.",
  starters: [
    "What do the client, server, and database each do?",
    "What happens when I open my reading list?",
    "When should the app use GET or POST?",
    "Should the browser cache my private reading list?",
    "How does the server remember who signed in?",
    "What makes an application server stateless?",
    "What happens if a book title is blank?",
    "Why does a missing book return 404?",
    "How should the client handle a 503 response?",
    "How does a load balancer help serve more readers?",
    "How can a retry avoid saving the same book twice?",
    "How would you diagnose a slow reading-list request?",
  ],
} as const;

export const loadBalancingOrbLesson = {
  id: "load-balancing",
  title: "Load Balancing",
  welcome: "Follow a request from the balancer to a healthy backend. Pick a question below or ask your own.",
  starters: [
    "Why do systems use a load balancer?",
    "How does the load balancing diagram route a request?",
    "When should I choose L4 over L7?",
    "When does least connections beat round robin?",
    "What do active and passive health checks do?",
    "How can health checks cause a cascading failure?",
    "How do I make the load balancer highly available?",
    "How does consistent hashing affect backend choice?",
    "How does connection draining protect a deployment?",
    "How do I balance a million WebSocket connections?",
  ],
} as const;

export const dnsOrbLesson = {
  id: "dns-architecture",
  title: "DNS Architecture",
  welcome: "Follow a DNS lookup from the client to an authoritative answer. Choose a question or ask your own.",
  starters: ["How does a DNS lookup work?", "What happens when a DNS answer is cached?", "What is the difference between NXDOMAIN and a timeout?", "How does a CNAME work?", "How do DNS record changes reach clients?", "What is the difference between DNSSEC and encrypted DNS?"],
} as const;

export const reverseProxyOrbLesson = {
  id: "reverse-proxies",
  title: "Reverse Proxies",
  welcome: "Follow a request through a reverse proxy, or ask about routing, caching, and trusted headers.",
  starters: ["What is a reverse proxy?", "How does path-based routing work?", "How does a proxy cache work?", "What happens when a backend fails?", "How should forwarded headers be trusted?", "What does TLS termination mean?"],
} as const;

export const orbLessons = {
  [introductionOrbLesson.id]: introductionOrbLesson,
  [internetOrbLesson.id]: internetOrbLesson,
  [dnsOrbLesson.id]: dnsOrbLesson,
  [reverseProxyOrbLesson.id]: reverseProxyOrbLesson,
  [clientServerOrbLesson.id]: clientServerOrbLesson,
  [loadBalancingOrbLesson.id]: loadBalancingOrbLesson,
} as const;

export type OrbLesson = keyof typeof orbLessons;
