"use client";

import { HeroSocialLinks } from "@/components/hero-social-links";
import Link from "@/components/navigation-link";
import { useEffect, useMemo, useRef, useState } from "react";
import { algorithmDemos } from "@/data/algorithms";

import { HomeChatbot } from "./home-chatbot";
import { NavSymbol } from "./nav-symbol";
import hero from "./home-hero.module.css";

const categories = ["All", "Arrays", "Graphs", "Search"];
const values = [3, 7, 11, 16, 23, 31, 42];
const windowValues = [1, 3, -1, -3, 5, 3, 6];
const graphNodes = [
  { id: "A", x: 13, y: 40 }, { id: "B", x: 34, y: 20 }, { id: "C", x: 34, y: 70 }, { id: "D", x: 65, y: 20 }, { id: "E", x: 84, y: 64 },
];
const graphEdges: Array<[string, string, number]> = [["A", "B", 4], ["A", "C", 2], ["C", "B", 1], ["B", "D", 5], ["C", "D", 8], ["D", "E", 2]];
const topoEdges: Array<[string, string]> = [["A", "C"], ["B", "C"], ["C", "D"], ["B", "D"]];

export default function AlgorithmLab() {
  const [selectedId, setSelectedId] = useState(algorithmDemos[0].id);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const selected = algorithmDemos.find((item) => item.id === selectedId) || algorithmDemos[0];
  const frame = selected.frames[step] || selected.frames[0];
  const filtered = useMemo(() => algorithmDemos.filter((item) => (category === "All" || item.category === category) && `${item.title} ${item.category} ${item.description}`.toLowerCase().includes(query.toLowerCase())), [category, query]);

  const demoHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (step >= selected.frames.length - 1) { setPlaying(false); return; }
      setStep(step + 1);
    }, 1100);
    return () => window.clearInterval(timer);
  }, [playing, selected.frames.length, step]);

  const choose = (id: string) => {
    setSelectedId(id);
    setStep(0);
    setPlaying(false);
    demoHeading.current?.focus({ preventScroll: true });
    demoHeading.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const previous = () => { setPlaying(false); setStep((current) => Math.max(0, current - 1)); };
  const next = () => { setPlaying(false); setStep((current) => Math.min(selected.frames.length - 1, current + 1)); };
  const reset = () => { setPlaying(false); setStep(0); };

  return <div className="algorithm-page">
    <section className={hero.hero} aria-labelledby="algorithm-title">
      <div className={hero.wrap}>
        <nav className="al-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Algorithm</span></nav>
        <div className={hero.layout}>
          <div className={hero.copy}>
            <span className={hero.eyebrow}>Algorithm visualizer</span>
            <h1 id="algorithm-title">See the algorithm.<br/><em>Understand the pattern.</em></h1>
            <p>Explore classic interview algorithms one step at a time. Follow the state, see the trade-offs, and build intuition that sticks.</p>
            <div className={hero.actions}><a href="#al-demo-title">Run a demo <NavSymbol name="arrow"/></a><a href="#al-library-title">Browse algorithms</a></div>
            <HeroSocialLinks/>
          </div>
          <div className="al-intro-art" aria-hidden="true">
            <div className="al-code-card">
              <div className="al-code-heading"><span>binary-search.ts</span><code>O(log n)</code></div>
              <pre><span>while</span>{" (low <= high) {"}{"\n"}{"  const mid = (low + high) >> 1;"}{"\n"}{"  "}<span>if</span>{" (a[mid] === target) "}{"\n"}{"    "}<em>return</em>{" mid;"}{"\n"}{"  if (a[mid] < target) low = mid + 1;"}{"\n"}{"  else high = mid - 1;"}{"\n"}{"}"}</pre>
              <div className="al-code-footer">{values.map(value => <span key={value} data-mid={value === 16}>{value}</span>)}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <div className="al-wrap">
      <section className="al-lab" aria-labelledby="al-demo-title">
        <div className="al-section-heading"><div><span className="al-eyebrow"><i /> INTERACTIVE LAB</span><h2 id="al-demo-title">Run it, one step at a time.</h2><p>Choose a demo and follow each decision as the algorithm works through the input.</p></div><span className="al-mono al-muted">{String(algorithmDemos.length).padStart(2, "0")} DEMOS</span></div>
        <div className="al-lab-layout">
          <div className="al-demo-card">
            <div className="al-demo-heading"><div className="al-row"><span className="al-step-count">{String(step + 1).padStart(2, "0")}</span><div><span className="al-eyebrow">{selected.category} · {selected.difficulty}</span><h3 ref={demoHeading} tabIndex={-1}>{selected.title}</h3></div></div><div className="al-complexity"><span className="al-mono">TIME</span><b>{selected.complexity}</b><span className="al-complexity-divider" /><span className="al-mono">SPACE</span><b>{selected.space}</b></div></div>
            <div className={`al-visual al-visual-${selected.visual}`} aria-label={`${selected.title} visualization`}>
              {selected.visual === "graph" && <>
                <svg className="al-graph-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  {graphEdges.map(([from, to]) => {
                    const a = graphNodes.find(node => node.id === from)!;
                    const b = graphNodes.find(node => node.id === to)!;
                    return <line key={from + to} x1={a.x} y1={a.y} x2={b.x} y2={b.y}/>;
                  })}
                </svg>
                {graphEdges.map(([from, to, weight]) => {
                  const a = graphNodes.find(node => node.id === from)!;
                  const b = graphNodes.find(node => node.id === to)!;
                  return <span className="al-edge-weight" key={from + to} style={{left: (a.x + b.x) / 2 + "%", top: (a.y + b.y) / 2 + "%"}}>{weight}</span>;
                })}
                {graphNodes.map((node) => <div key={node.id} className={`al-graph-node ${frame.current === graphNodes.findIndex((n) => n.id === node.id) ? "current" : ""} ${frame.visited?.includes(node.id) ? "visited" : ""}`} style={{ left: `${node.x}%`, top: `${node.y}%` }}><b>{node.id}</b><small>{frame.distances?.[node.id] ?? "∞"}</small></div>)}
                <span className="al-viz-legend"><i className="current-dot" /> current node <i className="visited-dot" /> visited</span>
              </>}
              {selected.visual === "search" && <div className="al-array-visual"><div className="al-array-label">sorted input <span>target = 23</span></div><div className="al-array-cells">{values.map((value, index) => <div key={value} className={`al-array-cell ${index >= (frame.low ?? 0) && index <= (frame.high ?? values.length - 1) ? "in-range" : "out-range"} ${index === frame.current ? "mid" : ""} ${frame.found && index === frame.current ? "found" : ""}`}><small>{index}</small><b>{value}</b><em>{index === frame.current ? (frame.found ? "found" : "mid") : index === frame.low ? "lo" : index === frame.high ? "hi" : ""}</em></div>)}</div><div className="al-range-track"><i style={{ left: `${((frame.low ?? 0) / values.length) * 100}%`, width: `${(((frame.high ?? 6) - (frame.low ?? 0) + 1) / values.length) * 100}%` }} /></div></div>}
              {selected.visual === "window" && <div className="al-array-visual"><div className="al-array-label">input array <span>window size = 3</span></div><div className="al-array-cells al-window-cells">{windowValues.map((value, index) => <div key={index} className={`al-array-cell ${frame.active?.includes(index) ? "window-active" : "out-range"} ${index === frame.current ? "window-max" : ""}`}><small>{index}</small><b>{value}</b><em>{index === frame.current ? "max" : ""}</em></div>)}</div><div className="al-window-output"><span>window maximums</span><b>{[3, 3, 5, 5, 6].slice(0, step + 1).join("　")}</b></div></div>}
              {selected.visual === "topology" && <div className="al-topology-visual"><svg className="al-topology-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M20 20L45 48M70 20L45 48M45 48L45 76M70 20L45 76" /></svg>{[{ id: "A", x: 20, y: 20 }, { id: "B", x: 70, y: 20 }, { id: "C", x: 45, y: 48 }, { id: "D", x: 45, y: 76 }].map((node) => <span key={node.id} className={`al-topo-node ${frame.order?.includes(node.id) ? "processed" : ""} ${frame.queue?.includes(node.id) ? "queued" : ""}`} style={{ left: `${node.x}%`, top: `${node.y}%` }}>{node.id}<small>in: {topoEdges.filter(([from, to]) => to === node.id && !frame.order?.includes(from)).length}</small></span>)}<div className="al-topo-queue"><span>QUEUE</span><b>{frame.queue?.length ? frame.queue.join("　") : "empty"}</b><i /> <span>ORDER</span><b>{frame.order?.join(" → ") || "—"}</b></div></div>}
            </div>
            <div className="al-step-info"><span className="al-step-mark">{String(step + 1).padStart(2, "0")}<i>/</i>{String(selected.frames.length).padStart(2, "0")}</span><div><b>{frame.title}</b><p>{frame.explanation}</p></div></div>
            <div className="al-player"><div className="al-row"><button className="al-control" aria-label="Reset demo" onClick={reset}>↺</button><button className="al-control al-play" aria-label={playing ? "Pause demo" : "Play demo"} onClick={() => { if (step === selected.frames.length - 1) setStep(0); setPlaying(!playing); }}>{playing ? "Ⅱ" : "▶"}</button><button className="al-control" aria-label="Previous step" disabled={step === 0} onClick={previous}>←</button><button className="al-control" aria-label="Next step" disabled={step === selected.frames.length - 1} onClick={next}>→</button></div><div className="al-timeline" aria-label={`Step ${step + 1} of ${selected.frames.length}`}>{selected.frames.map((item, index) => <button key={item.title} aria-current={index === step ? "step" : undefined} aria-label={`Go to step ${index + 1}: ${item.title}`} className={index === step ? "active" : index < step ? "done" : ""} onClick={() => { setPlaying(false); setStep(index); }} />)}</div><span className="al-mono al-muted al-step-total">{step + 1} / {selected.frames.length}</span></div>
          </div>

          <aside className="al-concept-card"><div className="al-orb-mark" aria-hidden="true" /><span className="al-eyebrow">THE IDEA</span><h3>{selected.title}</h3><p>{selected.description}</p><div className="al-concept-rule" /><div className="al-concept-row"><span>Time complexity</span><b>{selected.complexity}</b></div><div className="al-concept-row"><span>Space complexity</span><b>{selected.space}</b></div><div className="al-concept-row"><span>Difficulty</span><b className={`al-difficulty ${selected.difficulty.toLowerCase()}`}>{selected.difficulty === "MED" ? "Medium" : selected.difficulty.charAt(0) + selected.difficulty.slice(1).toLowerCase()}</b></div><div className="al-insight"><span>↳</span><p>{selected.visual === "graph" ? "Greedy choice: once a node has the smallest tentative distance, its shortest path is final." : selected.visual === "search" ? "Invariant: if the target exists, it remains inside the inclusive [low, high] range." : selected.visual === "window" ? "Invariant: deque values stay decreasing, so the front is always the current window maximum." : "Invariant: a node enters the queue only when all its prerequisites have been processed."}</p></div></aside>
        </div>
      </section>

      <section className="al-library" aria-labelledby="al-library-title"><div className="al-section-heading"><div><span className="al-eyebrow"><i /> ALGORITHM LIBRARY</span><h2 id="al-library-title">Pick a pattern to practice.</h2><p>Filter by topic or search the library. Select an algorithm to load its demo.</p></div><span className="al-mono al-muted">{filtered.length} RESULTS</span></div>
        <div className="al-library-tools"><div className="al-search"><NavSymbol name="search"/><input type="search" aria-label="Search algorithms" placeholder="Search algorithms" value={query} onChange={(e) => setQuery(e.target.value)} /></div><div className="al-filters" role="group" aria-label="Filter algorithms by category">{categories.map((item) => <button key={item} className={category === item ? "active" : ""} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div></div>
        <div className="al-card-grid">{filtered.length ? filtered.map((item) => <button id={`demo-${item.id}`} key={item.id} className={`al-algorithm-card ${selectedId === item.id ? "selected" : ""}`} onClick={() => choose(item.id)} aria-pressed={selectedId === item.id}><div className="al-card-top"><span className="al-card-index">{String(algorithmDemos.indexOf(item) + 1).padStart(2, "0")}</span><span className={`al-difficulty ${item.difficulty.toLowerCase()}`}>{item.difficulty}</span></div><span className="al-card-category">{item.category}</span><b>{item.title}</b><p>{item.description}</p><div className="al-card-bottom"><code>{item.complexity}</code><span>{item.space} space</span><span className="al-open-demo">{selectedId === item.id ? "Selected" : "Run demo"} ↑</span></div></button>) : <p className="al-empty">No algorithms match your search. Try another term or category.</p>}</div>
      </section>
      <div className="al-note"><span className="al-eyebrow"><i /> KEEP EXPLORING</span><p>Small steps reveal the pattern. Replay the decisions, compare approaches, and ask why each step is safe.</p></div>
    </div>
    <HomeChatbot/>
  </div>;
}
