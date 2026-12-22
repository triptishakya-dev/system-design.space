"use client";
import { useEffect, useState } from "react";
import LessonDropdown from "../../lesson-dropdown";
import styles from "../../lesson.module.css";
import menu from "../../part-01/how-the-internet-works/scenario-menu.module.css";
import diagram from "./proxy-journey.module.css";
import { proxyJourney, scenarios, type Scenario } from "./journey-model";

export default function ProxyJourney() {
  const [scenario, setScenario] = useState<Scenario>("basic");
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const steps = proxyJourney(scenario), step = steps[index], end = index === steps.length - 1;
  useEffect(() => { if (!playing || end) return; const timer = window.setTimeout(() => { setIndex(i => i + 1); if (index + 1 === steps.length - 1) setPlaying(false); }, 3000); return () => window.clearTimeout(timer); }, [playing, end, index, steps.length]);
  function goTo(next: number) { setPlaying(false); setIndex(next); }
  return <section id="request-journey" className={`${styles.simulator} ${menu.simulator}`} aria-labelledby="proxy-journey-heading">
    <div className={styles.simHeader}><div><h2 id="proxy-journey-heading">Follow the request</h2><p>Choose a scenario, then select a step or play the journey. This is a simplified example.</p></div><div className={styles.options}><LessonDropdown label="Scenario" options={scenarios} value={scenario} onChange={value => { setScenario(value); goTo(0); }}/></div></div>
    <ol className={styles.steps} aria-label="Reverse proxy journey steps">{steps.map((item, i) => <li key={i}><button type="button" aria-current={i === index ? "step" : undefined} onClick={() => goTo(i)}><span>{i + 1}</span>{item.name}</button></li>)}</ol>
    <div className={diagram.network} aria-hidden="true">{["Client", "Reverse proxy", step.backend].map((name, i) => <div className={diagram.station} key={i} data-active={i === step.from || i === step.to || undefined} data-state={i === 2 && step.state ? "failed" : undefined}><span className={diagram.node}/><span>{name}</span>{i === 2 && step.state && <small>{step.state}</small>}{i === 1 && step.proxyState && <small className={diagram.proxyState}>{step.proxyState}</small>}</div>)}
      {step.from !== step.to && <span key={`${scenario}-${index}`} className={diagram.packet} style={{ left: `${100 / 6 + step.to * 100 / 3}%`, "--travel": `${(step.from - step.to) * 100 / 3}cqw` } as React.CSSProperties}/>}
    </div>
    <div className={styles.stepDetail} aria-live="polite" aria-atomic="true"><p className={styles.label}>Step {index + 1} of {steps.length}</p><h3>{step.title}</h3><p>{step.explanation}</p><code>{step.trace}</code>{step.state && <span className={diagram.srOnly}> {step.backend}: {step.state}.</span>}</div>
    <div className={styles.transport} aria-label="Playback controls"><button type="button" disabled={index === 0} onClick={() => goTo(index - 1)}>← Back</button><button type="button" className={styles.primary} onClick={() => { if (end) { setIndex(0); setPlaying(true); } else setPlaying(!playing); }}>{playing ? "Pause" : end ? "Replay" : "Play"}</button><button type="button" disabled={end} onClick={() => goTo(index + 1)}>Next →</button><button type="button" onClick={() => goTo(0)}>Reset</button></div>
  </section>;
}
