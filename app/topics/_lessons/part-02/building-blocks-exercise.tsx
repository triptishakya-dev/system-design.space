"use client";
import { useEffect, useState } from 'react';
import styles from '../lesson.module.css';
import visual from '../part-01/fundamentals-exercise.module.css';
import local from './building-blocks-exercise.module.css';
import { buildingBlocks } from './building-blocks-data';
import { buildingBlockVisuals } from './building-blocks-visuals';

export default function BuildingBlocksExercise({ slug }: { slug: string }) {
  const lesson = buildingBlocks[slug];
  const [choice, setChoice] = useState(0);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const scenario = lesson.scenarios[choice];
  const step = scenario.steps[index];
  const topicVisual = buildingBlockVisuals[slug];
  const scenarioVisual = topicVisual.scenarios[scenario.name];
  const end = index === scenario.steps.length - 1;
  useEffect(() => {
    if (!playing || end) return;
    const timer = window.setTimeout(() => { setIndex(index + 1); if (index + 1 === scenario.steps.length - 1) setPlaying(false); }, 3500);
    return () => window.clearTimeout(timer);
  }, [playing, end, index, scenario.steps.length]);
  function goTo(next: number) { setPlaying(false); setIndex(next); }
  return <section id="exercise" className={styles.simulator} aria-labelledby="exercise-title">
    <div className={styles.simHeader}><div><span className={styles.label}>Interactive journey</span><h2 id="exercise-title">Explore the scenario</h2><p>Choose a scenario and follow the highlighted components. This is a simplified example.</p></div>
      <div className={styles.options}><label>Scenario<select value={choice} onChange={event => { setChoice(Number(event.target.value)); setSelected(null); goTo(0); }}>{lesson.scenarios.map((item, i) => <option key={item.name} value={i}>{item.name}</option>)}</select></label></div></div>
    <ol className={styles.steps} aria-label="Journey steps">{scenario.steps.map((item, i) => <li key={item.title}><button type="button" aria-current={i === index ? 'step' : undefined} onClick={() => goTo(i)}><span>{i + 1}</span> {item.title}</button></li>)}</ol>
    <div className={visual.diagram}><p className={visual.diagramLabel}>Highlighted cards participate in this step. Select a card to learn its role.</p><div className={visual.nodes} role="group" aria-label={`${scenario.name} components`}>{scenario.nodes.map((node, i) => <button type="button" className={visual.node} data-active={step.active.includes(i) || undefined} aria-pressed={selected === node} onClick={() => setSelected(selected === node ? null : node)} key={node}><strong>{node}</strong><small>{step.active.includes(i) ? 'In this step' : 'Select to explore'}</small></button>)}</div>
      {selected && <p className={visual.info}><strong>{selected}:</strong> {topicVisual.nodes[selected]}</p>}
      <div className={local.trace}><span>Current activity</span><code>{scenarioVisual.traces[index]}</code></div>
    </div>
    <div className={styles.stepDetail} aria-live="polite" aria-atomic="true"><p className={styles.label}>Step {index + 1} of {scenario.steps.length}</p><h3>{step.title}</h3><p>{step.detail}</p>{end && <div className={visual.insight}><div><strong>Outcome</strong><p>{scenarioVisual.outcome}</p></div><div><strong>Trade-off</strong><p>{scenario.tradeoff}</p></div></div>}</div>
    <div className={styles.transport} role="group" aria-label="Playback controls"><button type="button" disabled={index === 0} onClick={() => goTo(index - 1)}>← Back</button><button type="button" className={styles.primary} onClick={() => { if (end) setIndex(0); setPlaying(!playing); }}>{playing ? 'Pause' : end ? 'Replay' : 'Play'}</button><button type="button" disabled={end} onClick={() => goTo(index + 1)}>Next →</button><button type="button" onClick={() => { setSelected(null); goTo(0); }}>Reset</button></div>
  </section>;
}
