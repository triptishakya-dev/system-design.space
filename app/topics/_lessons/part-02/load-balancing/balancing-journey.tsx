"use client";

import { useEffect, useState } from "react";
import styles from "../../lesson.module.css";
import LessonDropdown from "../../lesson-dropdown";
import menu from "../../part-01/how-the-internet-works/scenario-menu.module.css";
import diagram from "./journey.module.css";
import { algorithms, makeSteps, scenarios, type Algorithm, type Scenario } from "./journey-model";

export default function BalancingJourney() {
  const [scenario, setScenario] = useState<Scenario>("normal");
  const [algorithm, setAlgorithm] = useState<Algorithm>("round");
  const [randomSequence, setRandomSequence] = useState([3, 2, 4]);
  const [randomEligible, setRandomEligible] = useState(2);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const steps = makeSteps(scenario, algorithm, randomSequence, randomEligible);
  const step = steps[index];
  const end = index === steps.length - 1;
  useEffect(() => {
    if (!playing || end) return;
    const timer = window.setTimeout(() => { setIndex(i => i + 1); if (index + 1 === steps.length - 1) setPlaying(false); }, 3000);
    return () => window.clearTimeout(timer);
  }, [playing, index, end, steps.length]);
  function reroll() { setRandomSequence(Array.from({ length: 3 }, () => 2 + Math.floor(Math.random() * 3))); setRandomEligible(Math.random() < 0.5 ? 2 : 4); }
  function goTo(value: number) { setPlaying(false); setIndex(value); }
  return <section id="request-journey" className={`${styles.simulator} ${menu.simulator}`} aria-labelledby="journey-heading">
    <div className={styles.simHeader}><div><h2 id="journey-heading">Follow the request</h2><p>Pick a scenario, then select a step or play the journey. This is a simplified example.</p></div>
      <div className={`${styles.options} ${menu.controls}`}>
        <LessonDropdown label="Scenario" options={scenarios} value={scenario} onChange={value => { setScenario(value); if (algorithm === "random") reroll(); goTo(0); }}/>
        <LessonDropdown label="Algorithm" options={(Object.entries(algorithms) as [Algorithm, typeof algorithms[Algorithm]][]).map(([value, item]) => [value, item.label] as const)} value={algorithm} onChange={value => { setAlgorithm(value); if (value === "random") reroll(); goTo(0); }}/>
      </div></div>
    <ol className={styles.steps} aria-label="Request steps">{steps.map((item, position) => <li key={item.name}><button type="button" aria-current={position === index ? "step" : undefined} onClick={() => goTo(position)}><span>{position + 1}</span>{item.name}</button></li>)}</ol>
    <div className={diagram.network} aria-hidden="true">
      <div className={diagram.canvas}>
        <div className={diagram.tracks}><span/><span/><span/><span/><span/><span/></div>
        {["Client", "Load balancer", "Server A", "Server B", "Server C"].map((name, position) => {
          const status = position >= 2 ? step.states?.[position - 2] ?? "healthy" : undefined;
          return <div className={diagram.station} key={name} data-active={position === step.from || position === step.to || position === step.selected || undefined} data-state={status}>
            <span className={diagram.node}/><span>{scenario === "routing" && position === 2 ? "API · A" : scenario === "routing" && position === 3 ? "Images · B" : name}</span>
            {status && <small>{status === "failed" ? "Unhealthy" : status === "draining" ? "Draining" : status === "starting" ? "Starting" : "Healthy"}</small>}
            {status && status === "healthy" && <small className={diagram.metric}>{scenario === "routing" ? (position === 2 ? "API pool" : position === 3 ? "Image pool" : "Other pool") : step.metrics?.[position - 2]}</small>}
          </div>;
        })}
        {step.from !== step.to && <span key={`${scenario}-${algorithm}-${index}`} className={`${diagram.packet} ${step.from < 2 && step.to < 2 ? diagram.direct : diagram.branched}`} style={{ "--from-x": `${[10, 35, 78, 78, 78][step.from]}%`, "--from-y": `${[50, 50, 14, 46, 78][step.from]}%`, "--to-x": `${[10, 35, 78, 78, 78][step.to]}%`, "--to-y": `${[50, 50, 14, 46, 78][step.to]}%`, "--first-x": `${step.from >= 2 ? 56 : 35}%`, "--first-y": `${step.from >= 2 ? [50, 50, 14, 46, 78][step.from] : 50}%`, "--second-x": "56%", "--second-y": `${step.to >= 2 ? [50, 50, 14, 46, 78][step.to] : 50}%` } as React.CSSProperties}/>}
      </div>
      <span className={diagram.kind}>{step.kind ?? "Request"}</span>
    </div>
    <div className={styles.stepDetail} aria-live="polite" aria-atomic="true"><p className={styles.label}>Step {index + 1} of {steps.length}</p><h3>{step.title}</h3><p>{step.explanation}</p><code>{step.trace}</code><span className={diagram.srOnly}> Server states: {step.states?.map((state, i) => `${["A", "B", "C"][i]} ${state}`).join(", ")}.</span></div>
    <div className={styles.transport} aria-label="Playback controls"><button type="button" disabled={index === 0} onClick={() => goTo(index - 1)}>← Back</button><button type="button" className={styles.primary} onClick={() => { if (end) { setIndex(0); setPlaying(true); } else setPlaying(!playing); }}>{playing ? "Pause" : end ? "Replay" : "Play"}</button><button type="button" disabled={end} onClick={() => goTo(index + 1)}>Next →</button><button type="button" onClick={() => { if (algorithm === "random") reroll(); goTo(0); }}>Reset</button></div>
  </section>;
}
