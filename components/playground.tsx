"use client";

import { HeroSocialLinks } from "@/components/hero-social-links";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import Link from "@/components/navigation-link";
import { HomeChatbot } from "./home-chatbot";
import hero from "./home-hero.module.css";

type Kind = "client" | "cdn" | "lb" | "gateway" | "service" | "worker" | "cache" | "sql" | "nosql" | "blob" | "queue";
type NodeItem = { id: string; type: Kind; name: string; x: number; y: number; replicas: number; capacity: number; hit: number };
type Edge = { id: string; from: string; to: string };
type Graph = { nodes: NodeItem[]; edges: Edge[] };
type Finding = { severity: "ERROR" | "WARNING" | "SUGGESTION"; title: string; happening: string; why: string; investigate: string; nodeId?: string };

const definitions: Record<Kind, { label: string; desc: string; capacity: number; latency: number; group: string }> = {
  client: { label: "Client", desc: "Web and mobile users", capacity: 0, latency: 0, group: "Entry & routing" },
  cdn: { label: "CDN", desc: "Edge cache near users", capacity: 100000, latency: 2, group: "Entry & routing" },
  lb: { label: "Load Balancer", desc: "Spreads traffic across instances", capacity: 50000, latency: 1, group: "Entry & routing" },
  gateway: { label: "API Gateway", desc: "Auth, routing, rate limits", capacity: 20000, latency: 3, group: "Entry & routing" },
  service: { label: "App Service", desc: "Stateless application logic", capacity: 4000, latency: 5, group: "Compute" },
  worker: { label: "Worker", desc: "Consumes background jobs", capacity: 3000, latency: 0, group: "Compute" },
  cache: { label: "Cache", desc: "In-memory key-value cache", capacity: 100000, latency: 1, group: "Data" },
  sql: { label: "SQL Database", desc: "Relational, strongly consistent", capacity: 5000, latency: 12, group: "Data" },
  nosql: { label: "NoSQL Store", desc: "Partitioned key-value store", capacity: 10000, latency: 6, group: "Data" },
  blob: { label: "Object Storage", desc: "Files and media blobs", capacity: 50000, latency: 20, group: "Data" },
  queue: { label: "Message Queue", desc: "Buffers async events", capacity: 50000, latency: 2, group: "Async" },
};

const palette: Kind[] = ["client", "cdn", "lb", "gateway", "service", "worker", "cache", "sql", "nosql", "blob", "queue"];
const allowed: Record<Kind, Kind[]> = {
  client: ["cdn", "lb", "gateway", "service"], cdn: ["lb", "gateway", "service", "blob"], lb: ["gateway", "service"], gateway: ["lb", "service"],
  service: ["service", "lb", "cache", "sql", "nosql", "queue", "blob"], cache: ["sql", "nosql"], queue: ["worker"], worker: ["sql", "nosql", "blob", "cache", "service"], sql: [], nosql: [], blob: [],
};
const scenarioCards = [
  { name: "URL Shortener", level: "BEGINNER", badge: "b-easy", desc: "Short codes, a 100:1 read-heavy workload and durable storage.", available: true },
  { name: "Rate Limiter", level: "INTERMEDIATE", badge: "b-med", desc: "Per-user quotas enforced consistently across many API servers.", available: false },
  { name: "News Feed", level: "INTERMEDIATE", badge: "b-med", desc: "Fan-out on write vs read for millions of followers.", available: false },
  { name: "Chat Service", level: "ADVANCED", badge: "b-hard", desc: "Persistent connections, delivery receipts and ordering.", available: false },
];
const groups = [
  { name: "Functional", items: ["Create short links and redirect to the original URL", "Store every mapping durably for 5 years"] },
  { name: "Non-functional", items: ["Serve 20,000 redirects/s at peak", "Keep p99 redirect latency under 50 ms", "99.9% availability: no single point of failure on the redirect path"] },
  { name: "Stretch", items: ["Record click events without slowing redirects"] },
];
const requirements = groups.flatMap((g) => g.items);
const constraints = [["Peak redirects", "20,000 req/s"], ["New links", "200 req/s"], ["Read : write", "100 : 1"], ["Redirect latency", "p99 < 50 ms"], ["Availability", "99.9%"], ["Retention", "5 yrs · ~6B links"]];
const starter = (): Graph => ({
  nodes: [
    { id: "n1", type: "client", name: "Client", x: 32, y: 120, replicas: 1, capacity: 0, hit: 0 },
    { id: "n2", type: "service", name: "URL Service", x: 262, y: 120, replicas: 1, capacity: 4000, hit: 0 },
    { id: "n3", type: "sql", name: "PostgreSQL", x: 492, y: 120, replicas: 1, capacity: 5000, hit: 0 },
  ], edges: [{ id: "e1", from: "n1", to: "n2" }, { id: "e2", from: "n2", to: "n3" }],
});

function Icon({ kind }: { kind: string }) {
  const paths: Record<string, string> = {
    client: "M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z M8 20h8 M12 16v4",
    cdn: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3 12h18 M12 3c3 3.5 3 14.5 0 18 M12 3c-3 3.5-3 14.5 0 18",
    lb: "M12 3.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z M5 15.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z M19 15.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5z M12 8.5v3L5 15.5 M12 11.5l7 4",
    gateway: "M4 12h16 M12 4v16 M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z",
    service: "M6 3h12a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M6 14h12a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z M8 6.5h.01 M8 17.5h.01",
    worker: "M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9 7 7 M17 17l2.1 2.1 M4.9 19.1 7 17 M17 7l2.1-2.1",
    cache: "M13 3 5 14h6l-1 7 8-11h-6z", sql: "M5 6a7 3 0 1 0 14 0a7 3 0 0 0-14 0 M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6",
    nosql: "M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z", blob: "M4 6h16l-2 14H6z M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3", queue: "M4 7h16 M4 12h16 M4 17h10",
  };
  return <svg className="pg-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[kind] || "M5 12h14"} /></svg>;
}

function computeMetrics(graph: Graph) {
  const nodes = new Map(graph.nodes.map((n) => [n.id, n]));
  const outgoing = new Map(graph.nodes.map((n) => [n.id, [] as string[]]));
  const incoming = new Map(graph.nodes.map((n) => [n.id, [] as string[]]));
  const valid = graph.edges.filter((e) => { const a = nodes.get(e.from), b = nodes.get(e.to); return !!a && !!b && allowed[a.type].includes(b.type); });
  valid.forEach((e) => { outgoing.get(e.from)?.push(e.to); incoming.get(e.to)?.push(e.from); });
  const loads = Object.fromEntries(graph.nodes.map((n) => [n.id, 0])) as Record<string, number>;
  const flow = (from: string, to: string, reads: number, writes: number, depth: number) => send(to, reads, writes, depth + 1);
  const types = (ids: string[], list: Kind[]) => ids.filter((id) => list.includes(nodes.get(id)!.type));
  const send = (id: string, reads: number, writes: number, depth: number) => {
    const n = nodes.get(id); if (!n || depth > 14 || reads + writes < 0.01) return;
    if (n.type !== "client") loads[id] += reads + writes;
    const out = outgoing.get(id) || [];
    const each = (ids: string[], r: number, w: number) => ids.forEach((target) => flow(id, target, r / ids.length, w / ids.length, depth));
    if (["client", "lb", "gateway", "cdn"].includes(n.type)) {
      const route = types(out, ["cdn", "lb", "gateway", "service"]);
      const nextReads = n.type === "cdn" ? reads * (1 - n.hit / 100) : reads;
      each(route, nextReads, writes);
    } else if (n.type === "service") {
      const caches = types(out, ["cache"]), stores = types(out, ["sql", "nosql"]), down = types(out, ["service", "lb"]), queues = types(out, ["queue"]);
      if (caches.length || stores.length) {
        let miss = caches.length ? 0 : reads;
        caches.forEach((cacheId) => { const hasStore = types(outgoing.get(cacheId) || [], ["sql", "nosql"]).length > 0; if (hasStore) flow(id, cacheId, reads / caches.length, 0, depth); else { loads[cacheId] += reads / caches.length; miss += reads / caches.length * (1 - nodes.get(cacheId)!.hit / 100); } });
        each(stores, miss, writes);
      } else if (down.length) each(down, reads, writes);
      each(queues, reads, 0);
    } else if (n.type === "cache") each(types(out, ["sql", "nosql"]), reads * (1 - n.hit / 100), 0);
    else if (n.type === "queue") each(types(out, ["worker"]), reads, 0);
    else if (n.type === "worker") each(types(out, ["sql", "nosql", "blob"]), 0, reads / 50);
  };
  const clients = graph.nodes.filter((n) => n.type === "client");
  clients.forEach((n) => send(n.id, 20000 / Math.max(1, clients.length), 200 / Math.max(1, clients.length), 0));
  const reachable = new Set<string>();
  const visit = (id: string) => { if (reachable.has(id)) return; reachable.add(id); (outgoing.get(id) || []).forEach(visit); };
  clients.forEach((n) => visit(n.id));
  const utilization = Object.fromEntries(graph.nodes.map((n) => [n.id, n.capacity ? loads[n.id] / (n.capacity * n.replicas) : 0])) as Record<string, number>;
  const slow = (u: number) => u < .7 ? 1 : u < 1 ? 1.6 : 4 + (u - 1) * 12;
  const latency = (id: string, seen = new Set<string>()): number => {
    if (seen.has(id)) return 0;
    const n = nodes.get(id); if (!n) return 0;
    const nextSeen = new Set(seen); nextSeen.add(id);
    const out = outgoing.get(id) || [], base = definitions[n.type].latency * slow(utilization[id]);
    const average = (ids: string[]) => ids.length ? ids.reduce((sum, x) => sum + latency(x, nextSeen), 0) / ids.length : 0;
    if (n.type === "client") return average(types(out, ["cdn", "lb", "gateway", "service"]));
    if (n.type === "cdn") return base + (1 - n.hit / 100) * average(types(out, ["cdn", "lb", "gateway", "service"]));
    if (n.type === "lb" || n.type === "gateway") return base + average(types(out, ["cdn", "lb", "gateway", "service"]));
    if (n.type === "service") {
      const caches = types(out, ["cache"]), stores = types(out, ["sql", "nosql"]);
      if (caches.length) { const cache = nodes.get(caches[0])!; const storeIds = types(outgoing.get(cache.id) || [], ["sql", "nosql"]); return base + latency(cache.id, nextSeen) + (1 - cache.hit / 100) * average(storeIds); }
      if (stores.length) return base + average(stores);
      return base + average(types(out, ["service", "lb"]));
    }
    if (n.type === "cache") return base + (1 - n.hit / 100) * average(types(out, ["sql", "nosql"]));
    return base;
  };
  const pathOk = graph.nodes.some((n) => n.type === "service" && reachable.has(n.id)) && graph.nodes.some((n) => ["sql", "nosql"].includes(n.type) && reachable.has(n.id));
  const p99 = pathOk && clients.length ? Math.round(clients.reduce((sum, n) => sum + latency(n.id), 0) / clients.length * 2.2) : 0;
  return { nodes, outgoing, incoming, valid, loads, reachable, utilization, p99, pathOk };
}

function getFindings(graph: Graph): Finding[] {
  const findings: Finding[] = [];
  const metrics = computeMetrics(graph);
  const { nodes: nodeMap, outgoing, reachable, utilization, loads, p99, pathOk } = metrics;
  const clients = graph.nodes.filter((n) => n.type === "client");
  graph.edges.forEach((e) => {
    const from = nodeMap.get(e.from), to = nodeMap.get(e.to);
    if (!from || !to) return;
    if (!allowed[from.type].includes(to.type)) findings.push({ severity: "ERROR", title: `Check the connection to ${to.name}`, happening: `${definitions[from.type].label} does not normally call ${definitions[to.type].label} directly.`, why: "An invalid request path can bypass routing, application logic or the data access layer.", investigate: "Which component owns this request, and what should sit between these two steps?", nodeId: to.id });
  });
  if (!clients.length) findings.push({ severity: "ERROR", title: "No traffic source", happening: "Nothing on the canvas sends requests, so no request path can be checked.", why: "Every check for load, latency and failure starts where traffic enters the system.", investigate: "Add a Client from Components and connect it to whatever should receive requests first." });
  graph.nodes.forEach((n) => {
    if (n.type !== "client" && !reachable.has(n.id)) findings.push({ severity: "SUGGESTION", title: `${n.name} is not on any request path`, happening: "No traffic from a Client reaches it.", why: "Unconnected components add cost and operational load without serving users.", investigate: "Connect it where it is needed, or remove it.", nodeId: n.id });
  });
  const services = graph.nodes.filter((n) => n.type === "service" && reachable.has(n.id));
  const stores = graph.nodes.filter((n) => ["sql", "nosql"].includes(n.type) && reachable.has(n.id));
  if (clients.length && !services.length) findings.push({ severity: "ERROR", title: "Nothing runs the shortening logic", happening: "Requests from the client never reach an App Service.", why: "Something has to generate short codes, validate URLs and look up redirects.", investigate: "Which component should sit between users and your data?" });
  if (services.length && !stores.length) findings.push({ severity: "ERROR", title: "Short links have nowhere durable to live", happening: "No SQL or NoSQL store is reachable from your services.", why: "A cache alone loses every mapping on restart, and links must survive for five years.", investigate: "Which kind of store suits a simple key-to-URL lookup across billions of rows?", nodeId: services[0].id });
  graph.nodes.filter((n) => reachable.has(n.id) && n.capacity).forEach((n) => {
    if (!n.capacity || n.type === "client") return;
    const expectedLoad = loads[n.id] || 0;
    const total = n.capacity * n.replicas;
    if (utilization[n.id] > 1) findings.push({ severity: "WARNING", title: `${n.name} is over capacity (${Math.round(utilization[n.id] * 100)}%)`, happening: `${n.name} receives ~${format(expectedLoad)} req/s at peak against ${format(total)} req/s (${n.replicas} × ${format(n.capacity)}).`, why: "Past 100%, requests queue, latency climbs sharply and timeouts cascade back to every caller.", investigate: n.type === "sql" || n.type === "nosql" ? "Is most of this load reads, and does every read need to reach the database?" : "Can this tier scale horizontally, and what would need to change for it to do so?", nodeId: n.id });
    else if (utilization[n.id] > .8) findings.push({ severity: "SUGGESTION", title: `Little headroom on ${n.name} (${Math.round(utilization[n.id] * 100)}%)`, happening: `It runs at ${Math.round(utilization[n.id] * 100)}% of capacity at peak (${format(expectedLoad)} of ${format(total)} req/s).`, why: "Real traffic spikes above the planned peak, and a failed instance shifts its share onto the survivors.", investigate: "If one instance failed at peak, would the rest still fit the load?", nodeId: n.id });
    if (n.replicas < 2 && ["service", "sql", "nosql", "lb", "gateway"].includes(n.type)) findings.push({ severity: "WARNING", title: `${n.name} is a single point of failure`, happening: "This critical-path component has only one configured instance.", why: "If that instance becomes unavailable, redirects can fail even while other parts of the system are healthy.", investigate: "How would this path behave if this instance stopped responding?", nodeId: n.id });
  });
  if (pathOk && p99 > 50) findings.push({ severity: "WARNING", title: `Estimated p99 redirect latency is ${p99} ms`, happening: `The target is p99 < 50 ms. The request path is estimated at ~${p99} ms.`, why: "Redirects are on the critical path of every click; slow redirects feel broken to users.", investigate: "Which hop is slowest, and could most redirects avoid it?" });
  if (clients.length && services.length && !graph.nodes.some((n) => n.type === "queue" && reachable.has(n.id))) findings.push({ severity: "SUGGESTION", title: "Click events are not recorded", happening: "Nothing receives an event when a short link is opened.", why: "Writing a click row during each redirect would add roughly 20k writes/s to the redirect path.", investigate: "What would let the redirect return before the click event is stored?", nodeId: services[0].id });
  graph.nodes.filter((n) => n.type === "queue" && reachable.has(n.id) && !outgoing.get(n.id)?.some((id) => nodeMap.get(id)?.type === "worker")).forEach((n) => findings.push({ severity: "WARNING", title: `Events in ${n.name} are never consumed`, happening: "Nothing reads from this queue, so events pile up until it runs out of space.", why: "A queue only decouples work if something processes it at least as fast as it fills.", investigate: "What should consume these events, and where should the results end up?", nodeId: n.id }));
  return findings.sort((a, b) => ["ERROR", "WARNING", "SUGGESTION"].indexOf(a.severity) - ["ERROR", "WARNING", "SUGGESTION"].indexOf(b.severity));
}

function format(value: number) { return value >= 1000 ? `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k` : String(value); }

function getRequirementStatuses(graph: Graph): Array<"Met" | "Partial" | "Unmet"> {
  const metrics = computeMetrics(graph);
  const nodes = graph.nodes.filter((n) => metrics.reachable.has(n.id));
  const services = nodes.filter((n) => n.type === "service");
  const stores = nodes.filter((n) => n.type === "sql" || n.type === "nosql");
  const pathOk = services.length > 0 && stores.length > 0;
  const maxUtilization = Math.max(0, ...nodes.map((n) => metrics.utilization[n.id] || 0));
  const hasWorker = nodes.some((n) => n.type === "queue" && (metrics.outgoing.get(n.id) || []).some((id) => metrics.nodes.get(id)?.type === "worker"));
  const hardSpof = nodes.some((n) => ["service", "sql", "nosql", "lb", "gateway", "cdn"].includes(n.type) && n.replicas < 2);
  const oneStore = stores.length > 0 && !stores.some((n) => n.replicas > 1);
  return [pathOk ? "Met" : "Unmet", !stores.length ? "Unmet" : oneStore ? "Partial" : "Met", !pathOk ? "Unmet" : maxUtilization <= 1 ? "Met" : maxUtilization <= 1.25 ? "Partial" : "Unmet", !pathOk ? "Unmet" : metrics.p99 <= 50 ? "Met" : metrics.p99 <= 100 ? "Partial" : "Unmet", !pathOk ? "Unmet" : hardSpof ? "Unmet" : "Met", hasWorker ? "Met" : "Unmet"];
}

function RequirementPanel({ graph, findings }: { graph: Graph; findings: Finding[] }) {
  const statuses = getRequirementStatuses(graph);
  const counts = statuses.reduce((a, status) => ({ ...a, [status.toLowerCase()]: a[status.toLowerCase() as "met" | "partial" | "unmet"] + 1 }), { met: 0, partial: 0, unmet: 0 });
  return <>
    <div className="pg-col" style={{ gap: 4 }}>
      <div className="pg-row pg-between"><span className="pg-label">Requirements</span><span className="pg-mono pg-xs pg-muted">{counts.met}/{requirements.length} met</span></div>
      <div className="pg-progress"><i style={{ width: `${(counts.met / requirements.length) * 100}%` }} /></div>
      {groups.map((group) => <div key={group.name} className="pg-col">
        <span className="pg-mono pg-xs pg-muted" style={{ marginTop: 10 }}>{group.name}</span>
        {group.items.map((label) => { const index = requirements.indexOf(label); const status = statuses[index]; return <div key={label} className="pg-req"><span className={`pg-${status.toLowerCase()}`}>{status === "Met" ? "✓" : status === "Partial" ? "◐" : "✕"}</span><span>{label}</span><span /><span className={`pg-xs pg-${status.toLowerCase()}`}>{status}<span className="pg-muted"> · {status === "Met" ? "Current design supports this" : "Review the current request path"}</span></span></div>; })}
      </div>)}
    </div>
    <div className="pg-col"><span className="pg-eyebrow" style={{ marginBottom: 4 }}>Constraints</span>{constraints.map(([k, v]) => <div key={k} className="pg-kv"><span>{k}</span><span className="pg-mono">{v}</span></div>)}</div>
    {findings.some((f) => f.severity === "SUGGESTION") && <div className="pg-callout"><span>✳</span><span>Use the hints when you want a nudge. Each one asks a question to help you reason through the design.</span></div>}
  </>;
}

export default function Playground() {
  const [graph, setGraph] = useState<Graph>(starter);
  const [selected, setSelected] = useState<string | null>("n2");
  const [leftTab, setLeftTab] = useState<"problem" | "components">("problem");
  const [rightTab, setRightTab] = useState<"inspect" | "feedback">("inspect");
  const [mobileView, setMobileView] = useState<"brief" | "canvas" | "review">("canvas");
  const [connectFrom, setConnectFrom] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [hints, setHints] = useState<string[]>([]);
  const [savedAt, setSavedAt] = useState("");
  const [zoom, setZoom] = useState(100);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [toast, setToast] = useState("");
  const [submission, setSubmission] = useState(false);
  const [history, setHistory] = useState<Graph[]>([]);
  const [future, setFuture] = useState<Graph[]>([]);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: string; x: number; y: number; nodeX: number; nodeY: number; graph: Graph } | null>(null);
  const panRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const findings = useMemo(() => getFindings(graph), [graph]);
  const metrics = useMemo(() => computeMetrics(graph), [graph]);
  const selectedNode = graph.nodes.find((n) => n.id === selected) || null;
  const validEdges = metrics.valid;
  const p99 = metrics.p99;
  const selectedLoad = selectedNode ? metrics.loads[selectedNode.id] || 0 : 0;
  const selectedCapacity = selectedNode ? selectedNode.capacity * selectedNode.replicas : 0;
  const selectedUtilization = selectedNode && selectedCapacity ? (metrics.utilization[selectedNode.id] || 0) * 100 : 0;
  const firstWarning = findings.find((f) => f.severity === "WARNING");

  const fitCanvas = useCallback((nodes: NodeItem[]) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect?.width || !rect.height || !nodes.length) return;
    const left = Math.min(...nodes.map(n => n.x));
    const top = Math.min(...nodes.map(n => n.y));
    const width = Math.max(...nodes.map(n => n.x + 172)) - left;
    const height = Math.max(...nodes.map(n => n.y + 56)) - top;
    const percent = Math.max(1, Math.floor(100 * Math.min(1, (rect.width - 24) / width, (rect.height - 40) / height)));
    const scale = percent / 100;
    setZoom(percent);
    setPan({ x: (rect.width - width * scale) / 2 - left * scale, y: (rect.height - height * scale) / 2 - top * scale });
  }, []);
  const nodesRef = useRef(graph.nodes);
  useEffect(() => { nodesRef.current = graph.nodes; }, [graph.nodes]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let lastWidth = 0;
    let restored = false;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (!width || width === lastWidth) return;
      lastWidth = width;
      let nodes = nodesRef.current;
      if (!restored) {
        restored = true;
        try {
          const raw = localStorage.getItem("stratum.playground.url-shortener.v1");
          const draft = raw && JSON.parse(raw);
          if (draft && Array.isArray(draft.nodes) && Array.isArray(draft.edges)) {
            nodes = draft.nodes;
            setGraph({ nodes, edges: draft.edges });
            setSavedAt(draft.savedAt || "");
            setSelected(nodes.find(n => n.id === "n2")?.id ?? nodes[0]?.id ?? null);
          }
        } catch { /* Use the starter graph when local storage is unavailable. */ }
      }
      fitCanvas(nodes);
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [fitCanvas]);

  const updateGraph = useCallback((next: Graph) => { setHistory((h) => [...h.slice(-39), graph]); setFuture([]); setGraph(next); setSubmission(false); }, [graph]);
  const updateNode = (id: string, patch: Partial<NodeItem>) => updateGraph({ ...graph, nodes: graph.nodes.map((n) => n.id === id ? { ...n, ...patch } : n) });
  const addComponent = (kind: Kind, x?: number, y?: number) => {
    const id = `n${crypto.getRandomValues(new Uint32Array(2)).join("-")}`;
    const count = graph.nodes.filter((n) => n.type === kind).length + 1;
    const name = count === 1 ? definitions[kind].label : `${definitions[kind].label} ${count}`;
    updateGraph({ ...graph, nodes: [...graph.nodes, { id, type: kind, name, x: x ?? 120 + (graph.nodes.length % 3) * 50, y: y ?? 230 + (graph.nodes.length % 4) * 65, replicas: 1, capacity: definitions[kind].capacity, hit: kind === "cache" || kind === "cdn" ? 80 : 0 }] });
    setSelected(id); setLeftTab("components"); setMobileView("canvas");
  };
  const removeNode = (id: string) => { updateGraph({ nodes: graph.nodes.filter((n) => n.id !== id), edges: graph.edges.filter((e) => e.from !== id && e.to !== id) }); setSelected(null); };
  const beginConnect = () => { if (!selected) return; setConnectFrom(selected); setToast("Choose the component this one calls."); };
  const connectTo = (id: string) => {
    if (!connectFrom) { setSelected(id); return; }
    if (connectFrom === id) { setConnectFrom(null); setToast("Choose a different component to connect."); return; }
    if (graph.edges.some((e) => e.from === connectFrom && e.to === id)) { setToast("These components are already connected."); setConnectFrom(null); return; }
    updateGraph({ ...graph, edges: [...graph.edges, { id: `e${connectFrom}-${id}`, from: connectFrom, to: id }] }); setConnectFrom(null); setToast("");
  };
  const undo = () => { const prev = history.at(-1); if (!prev) return; setFuture((f) => [graph, ...f]); setGraph(prev); setHistory((h) => h.slice(0, -1)); };
  const redo = () => { const next = future[0]; if (!next) return; setHistory((h) => [...h, graph]); setGraph(next); setFuture((f) => f.slice(1)); };
  const reset = () => { setHistory((h) => [...h.slice(-39), graph]); setFuture([]); const next = starter(); setGraph(next); fitCanvas(next.nodes); setSelected("n2"); setConfirmReset(false); setSubmission(false); setToast("Canvas reset to the starter design. Undo restores your work."); };
  const save = () => { const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); try { localStorage.setItem("stratum.playground.url-shortener.v1", JSON.stringify({ ...graph, savedAt: time })); setSavedAt(time); setToast(`Draft saved in this browser at ${time}.`); } catch { setToast("Browser storage is unavailable, so this draft could not be saved."); } };
  const addHint = () => { const options = ["Start with the request path: who sends traffic, what runs the logic, and where does a short code → URL mapping live?", "Compare the read and write rates in the constraints. Which component receives redirect traffic, and what is its capacity per instance?", "Walk the redirect path one box at a time. If this single machine failed right now, would redirects still work?"]; if (hints.length < options.length) { setHints([...hints, options[hints.length]]); setLeftTab("problem"); setMobileView("brief"); } };
  const startDrag = (id: string, e: React.PointerEvent<HTMLButtonElement>) => { const node = graph.nodes.find((n) => n.id === id); if (!node || connectFrom) return; e.preventDefault(); dragRef.current = { id, x: e.clientX, y: e.clientY, nodeX: node.x, nodeY: node.y, graph }; e.currentTarget.setPointerCapture(e.pointerId); };
  const moveNode = (e: React.PointerEvent<HTMLButtonElement>) => { const drag = dragRef.current; if (!drag || !canvasRef.current) return; const scale = zoom / 100; const x = Math.max(8, Math.min(780, drag.nodeX + (e.clientX - drag.x) / scale)); const y = Math.max(8, Math.min(500, drag.nodeY + (e.clientY - drag.y) / scale)); setGraph((g) => ({ ...g, nodes: g.nodes.map((n) => n.id === drag.id ? { ...n, x, y } : n) })); };
  const endDrag = (e: React.PointerEvent<HTMLButtonElement>) => { const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    const node = graph.nodes.find(n => n.id === drag.id);
    if (node && (node.x !== drag.nodeX || node.y !== drag.nodeY)) {
      setHistory(h => [...h.slice(-39), drag.graph]);
      setFuture([]);
    }
    e.currentTarget.releasePointerCapture(e.pointerId); };
  const startPan = (e: React.PointerEvent<HTMLDivElement>) => { if ((e.target as Element).closest("button, .pg-toast")) return; panRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y }; e.currentTarget.setPointerCapture(e.pointerId); };
  const movePan = (e: React.PointerEvent<HTMLDivElement>) => { const drag = panRef.current; if (drag) setPan({ x: drag.panX + e.clientX - drag.x, y: drag.panY + e.clientY - drag.y }); };
  const endPan = (e: React.PointerEvent<HTMLDivElement>) => { if (panRef.current) { panRef.current = null; e.currentTarget.releasePointerCapture(e.pointerId); } };

  const switchMobileView = (view: "brief" | "canvas" | "review") => { setMobileView(view); if (view === "review") setRightTab("feedback"); if (view === "brief") setLeftTab("problem"); };
  const requirementStatuses = getRequirementStatuses(graph);

  return <div className="playground-page">
    <section className={hero.hero} aria-labelledby="pg-title">
      <div className={hero.wrap}>
        <nav className="pg-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Playground</span></nav>
        <div className={hero.layout}>
          <div className={hero.copy}>
            <span className={hero.eyebrow}>Architecture lab</span>
            <h1 id="pg-title">System design<br/><em>Playground.</em></h1>
            <p>Build an architecture on the canvas and see how each decision changes load, latency, and failure risk.</p>
            <div className={hero.actions}><a href="#pg-editor" onClick={() => setMobileView("canvas")}>Open the canvas <span aria-hidden="true">→</span></a></div>
            <HeroSocialLinks/>
            <div className={hero.trust}>Drafts stay in your browser</div>
          </div>
          <figure className="pg-preview">
            <figcaption><span>URL Shortener</span><small>Starter architecture</small></figcaption>
            <div className="pg-preview-path">{starter().nodes.map(node => <div key={node.id}><Icon kind={node.type}/><span>{node.name}</span></div>)}</div>
            <div className="pg-preview-stats">{[constraints[0], constraints[3]].map(([label, value]) => <div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>
          </figure>
        </div>
      </div>
    </section>
    <div className="pg-wrap">
        <section className="pg-scenario-section" aria-labelledby="pg-scenario-title">
          <h2 id="pg-scenario-title">Choose a scenario</h2>
          <div className="pg-scenarios">{scenarioCards.map((item) => <button key={item.name} className={`pg-card pg-scenario ${item.available ? "is-active" : "is-disabled"}`} onClick={() => { setMobileView("canvas"); document.getElementById("pg-editor")?.focus(); }} disabled={!item.available}><span className="pg-row pg-between pg-scenario-meta"><span className={`pg-badge ${item.badge}`}>{item.level}</span><span className="pg-xs pg-muted pg-mono">{item.available ? "Available" : "Coming next"}</span></span><span className="pg-h4">{item.name}</span><span className="pg-sm pg-muted">{item.desc}</span></button>)}</div>
        </section>
      <h2 id="pg-editor" tabIndex={-1}>Architecture workspace</h2>
      <div className="pg-mobile-segment" role="group" aria-label="Workspace view">{([["brief", "Brief"], ["canvas", "Canvas"], ["review", `Review · ${findings.length}`]] as const).map(([id, label]) => <button key={id} className={mobileView === id ? "on" : ""} aria-pressed={mobileView === id} onClick={() => switchMobileView(id)}>{label}</button>)}</div>
      <div className="pg-workspace">
        <aside className={`pg-col pg-left ${mobileView === "brief" ? "mobile-on" : ""}`} aria-label="Problem and components">
          <div className="pg-tabs" role="tablist" aria-label="Problem and components"><button role="tab" aria-selected={leftTab === "problem"} className={leftTab === "problem" ? "on" : ""} onClick={() => setLeftTab("problem")}>Problem</button><button role="tab" aria-selected={leftTab === "components"} className={leftTab === "components" ? "on" : ""} onClick={() => setLeftTab("components")}>Components</button></div>
          <div className="pg-scroll">
            {leftTab === "problem" ? <>
              <div className="pg-col" style={{ gap: 8 }}><div className="pg-row pg-between"><span className="pg-h4">URL Shortener</span><span className="pg-badge b-easy">BEGINNER</span></div><p className="pg-sm pg-muted">Design a service like bit.ly. Users submit a long URL and get a short code back; anyone who opens the short link is redirected to the original. Redirects vastly outnumber new links.</p></div>
              <RequirementPanel graph={graph} findings={findings} />
              {hints.length > 0 && <div className="pg-col" style={{ gap: 8 }}><div className="pg-row pg-between"><span className="pg-eyebrow">Hints</span><span className="pg-mono pg-xs pg-muted">{hints.length} used</span></div>{hints.map((hint, i) => <div className="pg-callout tip" key={hint}><span>✦</span><span><strong className="pg-mono pg-xs">Hint {i + 1}</strong><br />{hint}</span></div>)}</div>}
            </> : <>
              <p className="pg-xs pg-muted">Click a component to add it to the centre of the canvas, or drag it to a spot. Capacity is per instance.</p>
              {[...new Set(palette.map((kind) => definitions[kind].group))].map((group) => <div className="pg-col pg-pal-group" key={group}><span className="pg-eyebrow">{group}</span>{palette.filter((kind) => definitions[kind].group === group).map((kind) => <button key={kind} className="pg-palette-item" draggable onDragStart={(e) => e.dataTransfer.setData("application/stratum-component", kind)} onClick={() => addComponent(kind)}><Icon kind={kind} /><span className="pg-col pg-grow"><span>{definitions[kind].label}</span><span className="pg-xs pg-muted">{definitions[kind].desc}</span></span><span className="pg-mono pg-xs pg-muted">{definitions[kind].capacity ? format(definitions[kind].capacity) : ""}</span></button>)}</div>)}
            </>}
          </div>
        </aside>

        <section className={`pg-col pg-center ${mobileView === "canvas" ? "mobile-on" : ""}`} aria-label="Architecture canvas">
          <div className="pg-toolbar" role="toolbar" aria-label="Canvas tools">
            <div className="pg-row pg-tools"><button className="pg-btn pg-icon-btn" aria-label="Undo" disabled={!history.length} onClick={undo}>↶</button><button className="pg-btn pg-icon-btn" aria-label="Redo" disabled={!future.length} onClick={redo}>↷</button><span className="pg-divider" /><button className={`pg-btn pg-btn-sm ${connectFrom ? "on" : "ghost"}`} disabled={!selectedNode} onClick={beginConnect}><span className="pg-link-symbol">⎯</span>Connect</button><button className="pg-btn pg-icon-btn" aria-label="Delete selected component" disabled={!selected} onClick={() => selected && removeNode(selected)}>⌫</button><button className="pg-btn pg-btn-sm pg-mobile-add" onClick={() => { setLeftTab("components"); setMobileView("brief"); }}>＋ Add</button></div>
            <div className="pg-row pg-tools"><button className="pg-btn pg-icon-btn" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(10, z - 10))}>−</button><span className="pg-mono pg-xs pg-muted pg-zoom">{zoom}%</span><button className="pg-btn pg-icon-btn" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(150, z + 10))}>＋</button><button className="pg-btn pg-btn-sm ghost" onClick={() => { fitCanvas(graph.nodes); setToast("Canvas fitted to view."); }}>Fit</button><button className="pg-btn pg-btn-sm ghost" onClick={() => setConfirmReset(true)}>Reset</button></div>
          </div>
          <div ref={canvasRef} className={`pg-canvas ${connectFrom ? "is-connecting" : ""}`} onPointerDown={startPan} onPointerMove={movePan} onPointerUp={endPan} onPointerCancel={endPan} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const kind = e.dataTransfer.getData("application/stratum-component") as Kind; if (!definitions[kind]) return; const rect = e.currentTarget.getBoundingClientRect(); addComponent(kind, (e.clientX - rect.left - pan.x) / (zoom / 100) - 86, (e.clientY - rect.top - pan.y) / (zoom / 100) - 28); }}>
            <div className="pg-world" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom / 100})`, transformOrigin: "top left" }}>
              <svg className="pg-edge-layer" aria-hidden="true" width="100%" height="100%">{validEdges.map((edge) => { const a = graph.nodes.find((n) => n.id === edge.from)!, b = graph.nodes.find((n) => n.id === edge.to)!; const x1 = a.x + 172, y1 = a.y + 28, x2 = b.x, y2 = b.y + 28, mid = (x1 + x2) / 2; return <g key={edge.id}><path className={highlighted === edge.id ? "is-hot" : ""} d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`} /><circle cx={mid} cy={(y1 + y2) / 2} r="3" /></g>; })}{graph.edges.filter((edge) => !validEdges.some((v) => v.id === edge.id)).map((edge) => { const a = graph.nodes.find((n) => n.id === edge.from), b = graph.nodes.find((n) => n.id === edge.to); if (!a || !b) return null; return <path key={edge.id} className="is-invalid" d={`M${a.x + 172},${a.y + 28} L${b.x},${b.y + 28}`} />; })}</svg>
              {graph.nodes.map((node) => { const warning = findings.some((f) => f.nodeId === node.id && f.severity === "WARNING"); const error = findings.some((f) => f.nodeId === node.id && f.severity === "ERROR"); return <button key={node.id} className={`pg-node ${selected === node.id ? "is-selected" : ""} ${warning ? "is-warning" : ""} ${error ? "is-error" : ""} ${highlighted === node.id ? "is-hot" : ""}`} style={{ left: node.x, top: node.y }} aria-pressed={selected === node.id} onPointerDown={(e) => startDrag(node.id, e)} onPointerMove={moveNode} onPointerUp={endDrag} onPointerCancel={endDrag} onClick={() => connectTo(node.id)}><span className={`pg-node-icon ${node.type === "cache" || node.type === "cdn" ? "teal" : ""}`}><Icon kind={node.type} /></span><span className="pg-node-copy"><b>{node.name}</b><small>{node.replicas} instance{node.replicas === 1 ? "" : "s"} · {node.capacity ? `${format(node.capacity)} req/s` : "entry"}</small></span></button>; })}
            </div>
            {graph.nodes.length === 0 && <div className="pg-empty"><div className="pg-card"><b>Your canvas is empty</b><span className="pg-sm pg-muted">Add a Client from Components, then the pieces that serve its requests. Feedback updates after every change.</span></div></div>}
            {connectFrom && <div className="pg-overlay"><div className="pg-toast"><i className="pg-dot ac" /> <span className="pg-sm">Connecting from <strong>{graph.nodes.find((n) => n.id === connectFrom)?.name}</strong>. Choose the component it calls.</span><button className="pg-btn pg-btn-sm ghost" onClick={() => setConnectFrom(null)}>Cancel</button></div></div>}
            {confirmReset && <div className="pg-overlay"><div className="pg-toast" role="alertdialog" aria-label="Confirm reset"><span className="pg-sm">Reset to the starter design? Your changes can be restored with Undo.</span><button className="pg-btn pg-btn-sm ghost" onClick={() => setConfirmReset(false)}>Cancel</button><button className="pg-btn pg-btn-sm primary" onClick={reset}>Reset canvas</button></div></div>}
            {toast && !connectFrom && !confirmReset && <div className="pg-overlay"><div className="pg-toast" role="status"><span className="pg-sm">{toast}</span><button className="pg-btn pg-icon-btn" aria-label="Dismiss" onClick={() => setToast("")}>×</button></div></div>}
          </div>
          <div className="pg-live-status"><span><i className="pg-dot" />live check · {findings.length ? `${findings.length} findings` : "all checks clear"}</span><span className={p99 < 50 ? "pg-ok" : "pg-warn"}>p99 estimate {p99} ms</span><span className={firstWarning ? "pg-warn" : "pg-ok"}>{firstWarning ? firstWarning.title : "No bottleneck flagged"}</span><span className="pg-muted pg-desktop-only">Peak load 20k req/s</span></div>
          {selectedNode && <div className="pg-mobile-selected"><span>Selected: <strong>{selectedNode.name}</strong></span><button className="pg-btn pg-btn-sm" onClick={() => { setRightTab("inspect"); setMobileView("review"); }}>Configure</button></div>}
        </section>

        <aside className={`pg-col pg-right ${mobileView === "review" ? "mobile-on" : ""}`} aria-label="Inspect and feedback">
          <div className="pg-tabs" role="tablist" aria-label="Inspect and feedback"><button role="tab" aria-selected={rightTab === "inspect"} className={rightTab === "inspect" ? "on" : ""} onClick={() => setRightTab("inspect")}>Inspect</button><button role="tab" aria-selected={rightTab === "feedback"} className={rightTab === "feedback" ? "on" : ""} onClick={() => setRightTab("feedback")}>Feedback <span className="pg-badge b-mu">{findings.length}</span></button></div>
          <div className="pg-scroll">
            {rightTab === "inspect" ? selectedNode ? <>
              <div className="pg-row pg-component-head"><span className="pg-selected-icon"><Icon kind={selectedNode.type} /></span><span className="pg-col"><b className="pg-h4">{definitions[selectedNode.type].label}</b><span className="pg-xs pg-muted">{definitions[selectedNode.type].desc}</span></span></div>
              <div><label className="pg-label" htmlFor="pg-name">Name</label><input id="pg-name" className="pg-input" value={selectedNode.name} onChange={(e) => updateNode(selectedNode.id, { name: e.target.value })} /></div>
              {selectedNode.type !== "client" && <div className="pg-row pg-config-row"><div><span className="pg-label">Instances</span><div className="pg-step"><button aria-label="Fewer instances" disabled={selectedNode.replicas <= 1} onClick={() => updateNode(selectedNode.id, { replicas: Math.max(1, selectedNode.replicas - 1) })}>−</button><span aria-live="polite">{selectedNode.replicas}</span><button aria-label="More instances" onClick={() => updateNode(selectedNode.id, { replicas: Math.min(20, selectedNode.replicas + 1) })}>+</button></div></div><div className="pg-grow"><label className="pg-label" htmlFor="pg-cap">Capacity / instance (req/s)</label><input id="pg-cap" className="pg-input pg-mono" type="number" min={1} step={500} value={selectedNode.capacity} onChange={(e) => updateNode(selectedNode.id, { capacity: Math.max(1, Number(e.target.value) || 1) })} /></div></div>}
              {(selectedNode.type === "cache" || selectedNode.type === "cdn") && <div><label className="pg-label" htmlFor="pg-hit">Expected hit ratio</label><select id="pg-hit" className="pg-input" value={selectedNode.hit} onChange={(e) => updateNode(selectedNode.id, { hit: Number(e.target.value) })}><option value="40">40% · low reuse</option><option value="60">60% · moderate reuse</option><option value="80">80% · high reuse</option><option value="95">95% · very high reuse</option></select><p className="pg-xs pg-muted" style={{ marginTop: 6 }}>Share of reads answered without reaching the next hop. Justify it from the access pattern.</p></div>}
              {selectedNode.type !== "client" && <div className="pg-col"><div className="pg-kv"><span>Incoming at peak</span><span className="pg-mono">{format(selectedLoad)} req/s</span></div><div className="pg-kv"><span>Total capacity</span><span className="pg-mono">{format(selectedCapacity)} req/s</span></div><div className="pg-kv"><span>Utilisation</span><span className={`pg-mono ${selectedUtilization > 100 ? "pg-warn" : "pg-ok"}`}>{Math.round(selectedUtilization)}%</span></div><div className="pg-progress"><i className={selectedUtilization > 100 ? "warn-fill" : ""} style={{ width: `${Math.min(100, Math.round(selectedUtilization))}%` }} /></div></div>}
              {findings.filter((f) => f.nodeId === selectedNode.id).length > 0 && <div className="pg-col" style={{ gap: 8 }}><span className="pg-eyebrow">Issues on this component</span>{findings.filter((f) => f.nodeId === selectedNode.id).map((f) => <button className="pg-issue-card" key={f.title} onClick={() => { setRightTab("feedback"); setHighlighted(f.nodeId || null); }}><span className={`pg-badge ${f.severity === "ERROR" ? "b-hard" : f.severity === "WARNING" ? "b-med" : "b-easy"}`}>{f.severity}</span><span className="pg-sm pg-grow">{f.title}</span><span>→</span></button>)}</div>}
              <div className="pg-col" style={{ gap: 8 }}><span className="pg-eyebrow">Connections</span><span className="pg-xs pg-muted">Calls</span>{graph.edges.filter((e) => e.from === selectedNode.id).map((e) => <div className="pg-connection" key={e.id}><span>→ {graph.nodes.find((n) => n.id === e.to)?.name}</span><button aria-label="Remove connection" onClick={() => updateGraph({ ...graph, edges: graph.edges.filter((edge) => edge.id !== e.id) })}>×</button></div>)}{graph.edges.filter((e) => e.to === selectedNode.id).map((e) => <div className="pg-connection" key={`in-${e.id}`}><span>← {graph.nodes.find((n) => n.id === e.from)?.name}</span><button aria-label="Remove connection" onClick={() => updateGraph({ ...graph, edges: graph.edges.filter((edge) => edge.id !== e.id) })}>×</button></div>)}{!graph.edges.some((e) => e.from === selectedNode.id || e.to === selectedNode.id) && <span className="pg-xs pg-muted">No connections yet.</span>}</div>
            </> : <div className="pg-empty-copy"><b>Select a component</b><span className="pg-sm pg-muted">Choose a node on the canvas to inspect and configure it.</span></div> : <div className="pg-findings">
              <div className="pg-card pg-scope-note"><span className="pg-badge b-ac">TEACHING MODEL</span><p className="pg-xs pg-muted">Checks are rule-based estimates from your scenario and configured capacities, not a production traffic simulator.</p></div>
              {findings.map((f) => { const node = graph.nodes.find((n) => n.id === f.nodeId); return <article className="pg-card pg-finding" key={f.title}><div className="pg-row pg-between"><span className={`pg-badge ${f.severity === "ERROR" ? "b-hard" : f.severity === "WARNING" ? "b-med" : "b-easy"}`}>{f.severity}</span>{node && <button className="pg-link" onClick={() => { setSelected(node.id); setHighlighted(node.id); setRightTab("inspect"); setMobileView("canvas"); }}>Show on canvas ↗</button>}</div><h3>{f.title}</h3><dl><dt>What’s happening</dt><dd>{f.happening}</dd><dt>Why it matters</dt><dd>{f.why}</dd><dt>Investigate</dt><dd>{f.investigate}</dd></dl></article>; })}
            </div>}
          </div>
        </aside>
      </div>

      <div className="pg-card pg-bottom-bar">
        <div className="pg-bottom-progress"><div className="pg-row pg-between"><span className="pg-h4">Requirements</span><span className="pg-mono pg-xs"><b className="pg-ok">{requirementStatuses.filter((x) => x === "Met").length} met</b><span className="pg-muted"> · </span><b className="pg-warn">{requirementStatuses.filter((x) => x === "Partial").length} partial</b><span className="pg-muted"> · </span><b className="pg-err">{requirementStatuses.filter((x) => x === "Unmet").length} unmet</b></span></div><div className="pg-progress teal"><i style={{ width: `${Math.max(0, (requirementStatuses.filter((x) => x === "Met").length / requirements.length) * 100)}%` }} /></div></div>
        <span className="pg-mono pg-xs pg-muted pg-save-state" aria-live="polite">{savedAt ? `saved locally · ${savedAt}` : "Not saved yet"}</span>
        <div className="pg-row pg-bottom-actions"><button className="pg-btn" disabled={hints.length >= 3} onClick={addHint}><span>♧</span>{hints.length < 3 ? `Hint · ${3 - hints.length} left` : "No hints left"}</button><button className="pg-btn" onClick={save}>Save</button><button className="pg-btn primary" onClick={() => { setSubmission(true); setRightTab("feedback"); setMobileView("review"); setToast("Full design check complete. Review the findings and requirements below."); }}>Submit design</button></div>
      </div>
      {submission && <section className="pg-card pg-summary" aria-labelledby="pg-summary-title"><div className="pg-row pg-between"><div className="pg-col"><span className="pg-eyebrow">Submission summary · attempt 1</span><h2 className="pg-h3" id="pg-summary-title">{findings.some((f) => f.severity === "ERROR") ? "Your design has a few gaps to explore" : "Design check complete"}</h2></div><button className="pg-btn pg-btn-sm" onClick={() => setSubmission(false)}>Close summary</button></div><div className="pg-summary-grid"><div className="pg-col"><span className="pg-eyebrow">What was checked</span>{["Request path", "Durable mapping storage", "Peak throughput", "Redirect latency", "Single points of failure", "Asynchronous click events"].map((check) => <div className="pg-kv" key={check}><span>{check}</span><span className="pg-xs pg-muted">Reviewed</span></div>)}</div><div className="pg-col"><span className="pg-eyebrow">What to improve next</span>{findings.slice(0, 3).map((f) => <div key={f.title} className="pg-card flat"><b className="pg-h4">{f.title}</b><span className="pg-sm pg-muted">{f.investigate}</span></div>)}<div className="pg-kv"><span>Hints</span><span className="pg-mono">{hints.length} of 3 used</span></div><p className="pg-xs pg-muted">This score is based on a simplified, rule-based teaching model.</p></div></div></section>}
    </div>
    <HomeChatbot/>
  </div>;
}
