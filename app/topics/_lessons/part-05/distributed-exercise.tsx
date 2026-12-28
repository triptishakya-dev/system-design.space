"use client";
import { useEffect, useState } from 'react';
import styles from '../lesson.module.css';
import cards from '../part-01/fundamentals-exercise.module.css';
import decisionStyles from '../part-03/lld-exercise.module.css';
import diagram from './distributed-exercise.module.css';
import type { Snapshot } from './distributed-states';
import type { distributedLessons } from './distributed-data';

type Scenario = (typeof distributedLessons)[string]['scenarios'][number];
export default function DistributedExercise({ scenarios, snapshots, title = 'Explore the distributed system', showStateHeading = false, showJourneyHistory = false, showScenarioComparison = false }: { scenarios: Scenario[]; snapshots: Record<string, Snapshot[]>; title?: string; showStateHeading?: boolean; showJourneyHistory?: boolean; showScenarioComparison?: boolean }) {
  const [choice, setChoice] = useState(0);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const scenario = scenarios[choice];
  const step = scenario.steps[index];
  const path = step.visual;
  const decision = scenario.decision;
  const snapshot = snapshots[scenario.name][index];
  const end = index === scenario.steps.length - 1;
  const center = (i: number) => (i + 0.5) * 1000 / scenario.nodes.length;
  const from = center(path.from);
  const to = path.to === null ? from : center(path.to);
  const direction = Math.sign(to - from);
  useEffect(() => {
    if (!playing || end) return;
    const timer = window.setTimeout(() => { setIndex(index + 1); if (index + 1 === scenario.steps.length - 1) setPlaying(false); }, 3500);
    return () => window.clearTimeout(timer);
  }, [playing, end, index, scenario.steps.length]);
  function goTo(next: number) { setPlaying(false); setIndex(next); }
  function selectScenario(next: number) { setChoice(next); setSelected(null); setAnswer(null); goTo(0); }
  return <section id="exercise" className={styles.simulator} aria-labelledby="exercise-title">
    <div className={styles.simHeader}><div><span className={styles.label}>Interactive journey</span><h2 id="exercise-title">{title}</h2><p>Choose a scenario, follow the active interaction, and inspect the illustrative state.</p></div><div className={styles.options}><label>Scenario<select value={choice} onChange={event => selectScenario(Number(event.target.value))}>{scenarios.map((item, i) => <option key={item.name} value={i}>{item.name}</option>)}</select></label></div></div>
    {showScenarioComparison && <details className={diagram.comparison}><summary>Compare scenario outcomes</summary><p>Compare the result and cost of each illustrative path, then select one to explore its steps.</p><div className={diagram.comparisonGrid}>{scenarios.map((item, i) => <article key={item.name} className={diagram.comparisonCard} data-current={choice === i || undefined}><h3>{item.name}</h3><p><strong>Outcome:</strong> {item.outcome}</p><p><strong>Trade-off:</strong> {item.tradeoff}</p><button type="button" aria-pressed={choice === i} onClick={() => selectScenario(i)}>{choice === i ? 'Selected scenario' : 'Explore scenario'}</button></article>)}</div></details>}
    <ol className={styles.steps} aria-label="Journey steps">{scenario.steps.map((item, i) => <li key={item.title}><button type="button" aria-current={i === index ? 'step' : undefined} onClick={() => goTo(i)}><span>{i + 1}</span> {item.title}</button></li>)}</ol>
    <div className={diagram.network}><p className={diagram.hint}>Highlighted participants are involved in this step. Select one to learn its role.</p>
      <div className={diagram.nodes} role="group" aria-label={`${scenario.name} participants`} style={{'--count': scenario.nodes.length} as React.CSSProperties}>{scenario.nodes.map((item, i) => <button type="button" className={diagram.node} data-active={step.active.includes(i) || undefined} aria-pressed={selected === i} onClick={() => setSelected(selected === i ? null : i)} key={item.name}><strong>{item.name}</strong><small>{step.active.includes(i) ? 'In this step' : 'Select to explore'}</small></button>)}</div>
      <svg className={diagram.track} viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><line className={diagram.rail} x1={center(0)} y1="20" x2={center(scenario.nodes.length - 1)} y2="20"/>{path.to !== null && <><line key={`${choice}-${index}`} className={diagram.edge} data-state={path.state} data-animate={showJourneyHistory || undefined} pathLength={showJourneyHistory && path.state === 'flow' ? 100 : undefined} x1={from} y1="20" x2={to} y2="20"/>{path.state === 'flow' && <polygon className={diagram.marker} points={`${to},20 ${to - direction * 16},13 ${to - direction * 16},27`}/ >}{path.state === 'blocked' && <><circle className={diagram.marker} data-state="blocked" cx={(from + to) / 2} cy="20" r="7"/><line x1={(from+to)/2-8} x2={(from+to)/2+8} y1="12" y2="28" stroke="#ffb0bd" strokeWidth="3"/></>}</>}{path.to === null && <circle className={diagram.marker} cx={from} cy="20" r="7"/>}</svg>
      {selected !== null && <p className={diagram.info}><strong>{scenario.nodes[selected].name}:</strong> {scenario.nodes[selected].role}</p>}
      <div className={diagram.path} aria-label="Illustrative interaction"><span className={diagram.pathLabel}>Current interaction</span><p><strong>{scenario.nodes[path.from].name}</strong> {path.state === 'blocked' ? '— blocked —' : path.state === 'flow' ? '→' : '•'} {path.label}{path.to !== null && <> → <strong>{scenario.nodes[path.to].name}</strong></>}</p><p>{path.note}</p><p><code>{step.trace}</code></p></div>
      {showStateHeading && <span className={diagram.stateHeading}>Illustrative state at this step</span>}
      <dl className={diagram.snapshot} aria-label="Illustrative state at this step">{snapshot.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
    </div>
    {showJourneyHistory && <div className={diagram.history} aria-label="Journey event history"><h3>Journey so far</h3><p>Follow the interactions and state changes up to the selected step.</p><ol>{scenario.steps.slice(0, index + 1).map((event, i) => <li key={event.title} data-current={i === index || undefined}><button type="button" onClick={() => goTo(i)} aria-current={i === index ? 'step' : undefined}><span>{i + 1}</span><span><strong>{event.title}</strong><small>{scenario.nodes[event.visual.from].name}{event.visual.to === null ? ' · local action' : ` → ${scenario.nodes[event.visual.to].name}`} · {event.visual.label}</small><small>{snapshots[scenario.name][i].map(item => `${item.label}: ${item.value}`).join(' · ')}</small></span></button></li>)}</ol></div>}
    <div className={styles.stepDetail} aria-live="polite" aria-atomic="true"><p className={styles.label}>Step {index + 1} of {scenario.steps.length}</p><h3>{step.title}</h3><p>{step.text}</p>{end && <div className={cards.insight}><div><strong>Outcome</strong><p>{scenario.outcome}</p></div><div><strong>Trade-off</strong><p>{scenario.tradeoff}</p></div></div>}</div>
    {end && <div className={decisionStyles.decision}><fieldset><legend>Try a design decision: {decision.prompt}</legend><div className={decisionStyles.choices}>{(choice % 2 === 0 ? [0, 1] : [1, 0]).map(i => <button type="button" key={decision.options[i]} aria-pressed={answer === i} onClick={() => setAnswer(i)}>{decision.options[i]}</button>)}</div></fieldset>{answer !== null && <p className={decisionStyles.feedback} data-correct={answer === decision.correct} role="status"><strong>{answer === decision.correct ? 'Good choice.' : 'Consider the trade-off.'}</strong> {decision.feedback[answer]}</p>}</div>}
    <div className={styles.transport} role="group" aria-label="Playback controls"><button type="button" disabled={index === 0} onClick={() => goTo(index - 1)}>← Back</button><button type="button" className={styles.primary} onClick={() => { if (end) setIndex(0); setPlaying(!playing); }}>{playing ? 'Pause' : end ? 'Replay' : 'Play'}</button><button type="button" disabled={end} onClick={() => goTo(index + 1)}>Next →</button><button type="button" onClick={() => { setSelected(null); setAnswer(null); goTo(0); }}>Reset</button></div>
  </section>;
}
