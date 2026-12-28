"use client";

import { useEffect, useState } from "react";
import LessonDropdown from "../../lesson-dropdown";
import base from "../../lesson.module.css";
import menu from "../how-the-internet-works/scenario-menu.module.css";
import styles from "./lesson.module.css";
import { initialChoices, makeSteps, scenarios, type Choices, type NodeId, type Scenario } from "./journey-model";

const descriptions: Record<NodeId, string> = {
  customer: "The customer uses a browser or phone—the client—to send requests and show responses.",
  router: "A routing mechanism can direct requests to an available application instance. It also needs capacity and a failure plan.",
  app: "The application receives requests, applies business rules, and asks other components for information.",
  app2: "A second application instance can share work or serve new requests after a failure when routing and capacity are in place.",
  cache: "A cache holds reusable copies of selected data. Cached data can become outdated and needs a freshness strategy.",
  database: "The database stores application information, such as products and orders. It can be a shared dependency.",
};
const names: Record<NodeId, string> = { customer: "Customer", router: "Router", app: "Application A", app2: "Application B", cache: "Cache", database: "Database" };
const symbols: Record<NodeId, string> = { customer: "◉", router: "⇄", app: "▣", app2: "▣", cache: "◇", database: "▤" };

export default function Journey() {
  const [scenario, setScenario] = useState<Scenario>("browse");
  const [choices, setChoices] = useState<Choices>(initialChoices);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<NodeId | null>(null);
  const steps = makeSteps(scenario, choices);
  const current = steps[index];
  const end = index === steps.length - 1;
  useEffect(() => {
    if (!playing || end) return;
    const timer = window.setTimeout(() => { setIndex(index + 1); if (index + 1 === steps.length - 1) setPlaying(false); }, 3500);
    return () => window.clearTimeout(timer);
  }, [playing, end, index, steps.length]);
  function goTo(next: number) { setPlaying(false); setIndex(next); }
  function choose<K extends keyof Choices>(key: K, value: Choices[K]) { setChoices(prev => ({ ...prev, [key]: value })); setSelected(null); goTo(0); }
  function reset() { setChoices(initialChoices); setSelected(null); goTo(0); }
  const showRouter = (scenario === 'traffic' && choices.scaling === 'multiple' && index >= 2) || (scenario === 'failure' && choices.resilience === 'two') || (scenario === 'requirements' && (choices.traffic === 'sale' || choices.budget === 'larger') && index >= 3);
  const showCache = (scenario === 'cache' && choices.reads === 'cache') || (scenario === 'requirements' && choices.freshness === 'flexible' && index >= 2);
  const nodes: NodeId[] = ['customer', ...(showRouter ? ['router' as const] : []), 'app', ...(showRouter ? ['app2' as const] : []), ...(showCache ? ['cache' as const] : []), 'database'];
  function decision<K extends keyof Choices>(label: string, key: K, options: readonly (readonly [Choices[K], string])[]) {
    return <fieldset className={styles.decision}><legend>{label}</legend><div>{options.map(([value, name]) => <button key={value} type="button" aria-pressed={choices[key] === value} onClick={() => choose(key, value)}>{name}</button>)}</div></fieldset>;
  }
  return <section id="request-journey" className={`${base.simulator} ${menu.simulator}`} aria-labelledby="journey-heading">
    <div className={base.simHeader}><div><span className={base.label}>Interactive journey</span><h2 id="journey-heading">Build a grocery app</h2><p>Choose a scenario, explore the components, and see what changes. This is a simplified example, not a live system.</p></div>
      <div className={`${base.options} ${menu.controls}`}><LessonDropdown label="Scenario" options={scenarios} value={scenario} onChange={value => { setScenario(value); reset(); }} /></div>
    </div>
    {scenario !== 'browse' && <div className={styles.decisions}>
      {scenario === 'traffic' && decision('How should the application grow?', 'scaling', [['larger', 'Larger server'], ['multiple', 'Add a server']])}
      {scenario === 'failure' && decision('How many application instances?', 'resilience', [['one', 'One server'], ['two', 'Two servers + routing']])}
      {scenario === 'cache' && decision('How should product data be read?', 'reads', [['database', 'Database directly'], ['cache', 'Check a cache']])}
      {scenario === 'requirements' && <>
        {decision('Expected traffic', 'traffic', [['normal', 'Ordinary'], ['sale', 'Busy sale']])}
        {decision('Product data freshness', 'freshness', [['flexible', 'Briefly outdated is OK'], ['fresh', 'Favor fresh reads']])}
        {decision('Budget', 'budget', [['tight', 'Tight'], ['larger', 'More for redundancy']])}
      </>}
    </div>}
    <ol className={base.steps} aria-label="Journey steps">{steps.map((item, position) => <li key={item.name}><button type="button" aria-current={position === index ? 'step' : undefined} onClick={() => goTo(position)}><span>{position + 1}</span>{item.name}</button></li>)}</ol>
    <div className={styles.diagram} aria-label="Grocery application components">
      <p className={styles.diagramLabel}>Select a component to learn what it does</p>
      <div className={styles.nodes}>{nodes.map(node => <div className={styles.nodeGroup} key={node}>
        <button type="button" className={styles.node} data-active={current.active.includes(node) || undefined} data-failed={current.status?.[node] === 'Unavailable' || undefined} aria-pressed={selected === node} onClick={() => setSelected(selected === node ? null : node)}>
          <span className={styles.symbol} aria-hidden="true">{symbols[node]}</span><strong>{names[node]}</strong><small>{current.status?.[node] ?? (current.active.includes(node) ? 'Active in this step' : 'Select to learn')}</small>
        </button>
      </div>)}</div>
      <div className={styles.path}><span>Current path</span><div key={`${scenario}-${index}-${current.path}`} className={styles.pathFlow}>{current.path.split(" → ").map((part, i) => <span className={styles.pathPart} key={`${i}-${part}`}>{i > 0 && <b aria-hidden="true">→</b>}{part}</span>)}</div></div>
      {selected && <p className={styles.componentInfo}><strong>{names[selected]}:</strong> {descriptions[selected]}</p>}
    </div>
    <div className={base.stepDetail} aria-live="polite" aria-atomic="true"><p className={base.label}>Step {index + 1} of {steps.length}</p><h3>{current.title}</h3><p>{current.explanation}</p><code>{current.path}</code></div>
    <div className={base.transport} aria-label="Playback controls"><button type="button" disabled={index === 0} onClick={() => goTo(index - 1)}>← Back</button><button type="button" className={base.primary} onClick={() => { if (end) { setIndex(0); setPlaying(true); } else setPlaying(!playing); }}>{playing ? 'Pause' : end ? 'Replay' : 'Play'}</button><button type="button" disabled={end} onClick={() => goTo(index + 1)}>Next →</button><button type="button" onClick={reset}>Reset</button></div>
  </section>;
}
