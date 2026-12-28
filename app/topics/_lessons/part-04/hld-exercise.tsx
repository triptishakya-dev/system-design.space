"use client";
import { useEffect, useState } from 'react';
import styles from '../lesson.module.css';
import visual from '../part-01/fundamentals-exercise.module.css';
import local from '../part-03/lld-exercise.module.css';
import pathStyles from './hld-exercise.module.css';
import type { VisualStep } from './hld-visuals';
import type { lldDecisions } from '../part-03/lld-decisions';
import type { Lesson } from '../part-03/lld-data';

export default function HldExercise({ scenarios, decisions, visuals }: { scenarios: Lesson['scenarios']; decisions: (typeof lldDecisions)[string]; visuals: Record<string, VisualStep[]> }) {
  const [choice, setChoice] = useState(0);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const scenario = scenarios[choice];
  const step = scenario.steps[index];
  const decision = decisions[scenario.name];
  const path = visuals[scenario.name][index];
  const end = index === scenario.steps.length - 1;
  useEffect(() => {
    if (!playing || end) return;
    const timer = window.setTimeout(() => { setIndex(index + 1); if (index + 1 === scenario.steps.length - 1) setPlaying(false); }, 3500);
    return () => window.clearTimeout(timer);
  }, [playing, end, index, scenario.steps.length]);
  function goTo(next: number) { setPlaying(false); setIndex(next); }
  return <section id="exercise" className={styles.simulator} aria-labelledby="exercise-title">
    <div className={styles.simHeader}><div><span className={styles.label}>Interactive design</span><h2 id="exercise-title">Explore the design</h2><p>Choose a scenario and follow the highlighted participants. This is a simplified example.</p></div><div className={styles.options}><label>Scenario<select value={choice} onChange={event => { setChoice(Number(event.target.value)); setSelected(null); setAnswer(null); goTo(0); }}>{scenarios.map((item, i) => <option value={i} key={item.name}>{item.name}</option>)}</select></label></div></div>
    <ol className={styles.steps} aria-label="Design steps">{scenario.steps.map((item, i) => <li key={item.title}><button type="button" aria-current={i === index ? 'step' : undefined} onClick={() => goTo(i)}><span>{i + 1}</span> {item.title}</button></li>)}</ol>
    <div className={visual.diagram}><p className={visual.diagramLabel}>Highlighted cards participate in this step. Select a card to learn its role.</p><div className={visual.nodes} role="group" aria-label={`${scenario.name} participants`}>{scenario.nodes.map((item, i) => <button type="button" key={item.name} className={visual.node} data-active={step.active.includes(i) || undefined} aria-pressed={selected === i} onClick={() => setSelected(selected === i ? null : i)}><strong>{item.name}</strong><small>{step.active.includes(i) ? 'In this step' : 'Select to explore'}</small></button>)}</div>
      {selected !== null && <p className={visual.info}><strong>{scenario.nodes[selected].name}:</strong> {scenario.nodes[selected].role}</p>}
      <div className={pathStyles.path} aria-label="Illustrative interaction"><span className={pathStyles.label}>Interaction at this step</span><div className={pathStyles.route}><span className={pathStyles.endpoint}>{scenario.nodes[path.from].name}</span><span className={pathStyles.link} data-state={path.state}><span className={pathStyles.arrow} aria-hidden="true">{path.state === 'blocked' ? '×' : path.state === 'flow' ? '→' : '•'}</span>{path.state === 'blocked' && <span>Blocked:</span>}{path.label}</span>{path.to !== null && <span className={pathStyles.endpoint}>{scenario.nodes[path.to].name}</span>}</div><p className={pathStyles.note}>{path.note}</p><p className={pathStyles.example}><span>Example: </span><code>{step.trace}</code></p></div>
    </div>
    <div className={styles.stepDetail} aria-live="polite" aria-atomic="true"><p className={styles.label}>Step {index + 1} of {scenario.steps.length}</p><h3>{step.title}</h3><p>{step.text}</p>{end && <div className={visual.insight}><div><strong>Outcome</strong><p>{scenario.outcome}</p></div><div><strong>Trade-off</strong><p>{scenario.tradeoff}</p></div></div>}</div>
    {end && <div className={local.decision}><fieldset><legend>Try a design decision: {decision.prompt}</legend><div className={local.choices}>{(choice % 2 === 0 ? [0, 1] : [1, 0]).map(i => <button type="button" key={decision.options[i]} aria-pressed={answer === i} onClick={() => setAnswer(i)}>{decision.options[i]}</button>)}</div></fieldset>{answer !== null && <p className={local.feedback} data-correct={answer === decision.correct} role="status"><strong>{answer === decision.correct ? 'Good choice.' : 'Consider the trade-off.'}</strong> {decision.feedback[answer]}</p>}</div>}
    <div className={styles.transport} role="group" aria-label="Playback controls"><button type="button" disabled={index === 0} onClick={() => goTo(index - 1)}>← Back</button><button type="button" className={styles.primary} onClick={() => { if (end) setIndex(0); setPlaying(!playing); }}>{playing ? 'Pause' : end ? 'Replay' : 'Play'}</button><button type="button" disabled={end} onClick={() => goTo(index + 1)}>Next →</button><button type="button" onClick={() => { setSelected(null); setAnswer(null); goTo(0); }}>Reset</button></div>
  </section>;
}
