"use client";

import { useEffect, useState } from "react";
import styles from "../lesson.module.css";
import diagram from "./fundamentals-exercise.module.css";
import { exercises } from "./fundamentals-exercises";
import { visuals } from "./fundamentals-visuals";

export default function FundamentalsExercise({ slug }: { slug: string }) {
  const exercise = exercises[slug];
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const scenario = exercise.scenarios[scenarioIndex];
  const visual = visuals[slug][scenarioIndex];
  const current = scenario.steps[stepIndex];
  const end = stepIndex === scenario.steps.length - 1;
  useEffect(() => {
    if (!playing || end) return;
    const timer = window.setTimeout(() => {
      setStepIndex(stepIndex + 1);
      if (stepIndex + 1 === scenario.steps.length - 1) setPlaying(false);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [playing, end, stepIndex, scenario.steps.length]);
  function goTo(index: number) { setPlaying(false); setStepIndex(index); }
  function reset() { setSelected(null); goTo(0); }
  return <section id="exercise" className={styles.simulator} aria-labelledby="exercise-title">
    <div className={styles.simHeader}>
      <div><span className={styles.label}>Interactive exercise</span><h2 id="exercise-title">{exercise.title}</h2><p>{exercise.description} This is a simplified example.</p></div>
      <div className={styles.options}><label>Scenario
        <select value={scenarioIndex} onChange={event => { setScenarioIndex(Number(event.target.value)); reset(); }}>
          {exercise.scenarios.map((item, index) => <option value={index} key={item.name}>{item.name}</option>)}
        </select>
      </label></div>
    </div>
    <ol className={styles.steps} aria-label="Exercise steps">
      {scenario.steps.map((item, index) => <li key={item.label}><button type="button" aria-current={index === stepIndex ? "step" : undefined} onClick={() => goTo(index)}><span>{index + 1}</span> {item.label}</button></li>)}
    </ol>
    <div className={diagram.diagram}>
      <p className={diagram.diagramLabel}>Highlighted cards are involved in this step. Select a card to learn more.</p>
      <div className={diagram.nodes} role="group" aria-label={`${scenario.name} conceptual diagram`}>
        {visual.nodes.map((node, index) => <button type="button" className={diagram.node} key={node.name}
          data-active={visual.active[stepIndex].includes(index) || undefined} aria-pressed={selected === index}
          onClick={() => setSelected(selected === index ? null : index)}>
          <strong>{node.name}</strong><small>{visual.active[stepIndex].includes(index) ? "In this step" : "Select to explore"}</small>
        </button>)}
      </div>
      {selected !== null && <p className={diagram.info}><strong>{visual.nodes[selected].name}:</strong> {visual.nodes[selected].description}</p>}
    </div>
    <div className={styles.stepDetail} aria-live="polite" aria-atomic="true">
      <p className={styles.label}>Step {stepIndex + 1} of {scenario.steps.length}</p>
      <h3>{current.title}</h3><p>{current.detail}</p><code>{current.signal}</code>
      {end && <div className={diagram.insight}><div><strong>What this shows</strong><p>{visual.takeaway}</p></div><div><strong>Trade-off or limit</strong><p>{visual.limitation}</p></div></div>}
    </div>
    <div className={styles.transport} role="group" aria-label="Playback controls">
      <button type="button" disabled={stepIndex === 0} onClick={() => goTo(stepIndex - 1)}>← Back</button>
      <button type="button" className={styles.primary} onClick={() => { if (end) setStepIndex(0); setPlaying(!playing); }}>{playing ? "Pause" : end ? "Replay" : "Play"}</button>
      <button type="button" disabled={end} onClick={() => goTo(stepIndex + 1)}>Next →</button>
      <button type="button" onClick={reset}>Reset</button>
    </div>
  </section>;
}
