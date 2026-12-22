"use client";
import { useEffect, useState } from "react";
import LessonDropdown from "../../lesson-dropdown";
import styles from "../../lesson.module.css";
import menu from "../../part-01/how-the-internet-works/scenario-menu.module.css";
import diagram from "./dns-journey.module.css";
import { dnsJourney, packetPath, scenarios, type Scenario } from "./journey-model";

const stations = ["Client", "Resolver", "Root", ".com TLD", "Authoritative"];
export default function DnsJourney() {
  const [scenario, setScenario] = useState<Scenario>("first");
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const steps = dnsJourney(scenario), step = steps[index], end = index === steps.length - 1;
  const path = packetPath(step.from, step.to);
  useEffect(() => {
    if (!playing || end) return;
    const timer = window.setTimeout(() => { setIndex(i => i + 1); if (index + 1 === steps.length - 1) setPlaying(false); }, 3000);
    return () => window.clearTimeout(timer);
  }, [playing, end, index, steps.length]);
  function goTo(next: number) { setPlaying(false); setIndex(next); }
  return <section id="request-journey" className={`${styles.simulator} ${menu.simulator}`} aria-labelledby="dns-journey-heading">
    <div className={styles.simHeader}><div><h2 id="dns-journey-heading">Follow the DNS lookup</h2><p>Choose a scenario, then select a step or play the journey. This is a simplified example.</p></div>
      <div className={styles.options}><LessonDropdown label="Scenario" options={scenarios} value={scenario} onChange={value => { setScenario(value); goTo(0); }}/></div>
    </div>
    <ol className={styles.steps} aria-label="DNS lookup steps">{steps.map((item, i) => <li key={i}><button type="button" aria-current={i === index ? "step" : undefined} onClick={() => goTo(i)}><span>{i + 1}</span>{item.name}</button></li>)}</ol>
    <div className={diagram.network} aria-hidden="true">
      <div className={diagram.canvas}>
        <div className={diagram.tracks}><span/><span/><span/><span/><span/><span/></div>
        {stations.map((name, i) => <div className={diagram.station} key={name} data-active={i === step.from || i === step.to || undefined}><span className={diagram.node}/>{name}</div>)}
        {path.length > 0 && <span key={`${scenario}-${index}`} className={`${diagram.packet} ${path.length === 2 ? diagram.direct : diagram.branched}`} style={{
          "--x0": `${path[0].x}%`, "--y0": `${path[0].y}%`,
          "--x1": `${path[1].x}%`, "--y1": `${path[1].y}%`,
          "--x2": `${(path[2] ?? path[1]).x}%`, "--y2": `${(path[2] ?? path[1]).y}%`,
          "--x3": `${(path[3] ?? path[1]).x}%`, "--y3": `${(path[3] ?? path[1]).y}%`,
        } as React.CSSProperties}/>}
      </div>
      <span className={diagram.note}>Highlighted endpoints and the moving dot show the current exchange. Caching steps stay at the resolver.</span>
    </div>
    <div className={styles.stepDetail} aria-live="polite" aria-atomic="true"><p className={styles.label}>Step {index + 1} of {steps.length}</p><h3>{step.title}</h3><p>{step.explanation}</p><code>{step.trace}</code></div>
    <div className={styles.transport} aria-label="Playback controls"><button type="button" disabled={index === 0} onClick={() => goTo(index - 1)}>← Back</button><button type="button" className={styles.primary} onClick={() => { if (end) { setIndex(0); setPlaying(true); } else setPlaying(!playing); }}>{playing ? "Pause" : end ? "Replay" : "Play"}</button><button type="button" disabled={end} onClick={() => goTo(index + 1)}>Next →</button><button type="button" onClick={() => goTo(0)}>Reset</button></div>
  </section>;
}
