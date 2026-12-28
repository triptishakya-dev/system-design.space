'use client';
import { useId, useState } from 'react';
import { exercises, exerciseLinks } from './exercise-data';
import styles from './blog-exercise.module.css';

export default function BlogExercise({ topic }: { topic: keyof typeof exercises }) {
  const exercise = exercises[topic];
  const [choice, setChoice] = useState(0);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const id = useId();
  const scenario = exercise.scenarios[choice];
  const step = scenario.steps[index];
  const end = index === scenario.steps.length - 1;
  const participantName = (node: number | string) => typeof node === 'number' ? exercise.nodes[node].name : node;
  function chooseScenario(next: number) { setChoice(next); setIndex(0); setSelected(null); setAnswer(null); }
  function reset() { setIndex(0); setSelected(null); setAnswer(null); }
  return <section id="exercise" tabIndex={-1} className={styles.exercise} aria-labelledby={`${id}-title`}>
    <header className={styles.header}><div><span className={styles.eyebrow}>Interactive journey</span><h2 id={`${id}-title`}>{exercise.title}</h2><p>{exercise.intro}</p></div><label htmlFor={`${id}-scenario`}>Scenario<select id={`${id}-scenario`} value={choice} onChange={event => chooseScenario(Number(event.target.value))}>{exercise.scenarios.map((item, i) => <option key={item.name} value={i}>{item.name}</option>)}</select></label></header>
    <details className={styles.comparison}><summary>Compare scenario outcomes</summary><div className={styles.comparisonGrid}>{exercise.scenarios.map((item,i)=><div key={item.name} className={styles.comparisonCard}><h3>{item.name}</h3><p><strong>Outcome:</strong> {item.outcome}</p><p><strong>Trade-off:</strong> {item.tradeoff}</p><button type="button" aria-pressed={choice===i} onClick={()=>chooseScenario(i)}>{choice===i?'Selected scenario':'Explore scenario'}</button></div>)}</div></details>
    <ol className={styles.steps} aria-label="Journey steps">{scenario.steps.map((item,i)=><li key={item.title}><button type="button" aria-current={i===index?'step':undefined} onClick={()=>setIndex(i)}><span>{i+1}</span>{item.title}</button></li>)}</ol>
    <div className={styles.board}><p className={styles.hint}>Highlighted participants are active in this step. Select any participant to learn its role.</p><div className={styles.nodes} role="group" aria-label="Participants">{exercise.nodes.map((node,i)=><button type="button" key={node.name} data-active={step.active.includes(i)||undefined} aria-pressed={selected===i} onClick={()=>setSelected(selected===i?null:i)}><strong>{node.name}</strong><small>{step.active.includes(i)?'Active in this step':'Select to explore'}</small></button>)}</div><div aria-live="polite" aria-atomic="true">{selected!==null && <p className={styles.nodeInfo}><strong>{exercise.nodes[selected].name}:</strong> {exercise.nodes[selected].role}</p>}</div>
      <div className={styles.interaction}><span className={styles.eyebrow}>Current interaction</span><div className={styles.connections} aria-label="Participant connections">{exerciseLinks[topic][choice][index].map((link,i)=><div key={i} className={styles.connection} data-blocked={link.blocked || undefined}><span>{participantName(link.from)}</span><b aria-label={link.blocked?'connection blocked':link.to===null?'local action':'connects to'}>{link.blocked?'⟂':link.to===null?'•':'→'}</b>{link.to!==null && <span>{participantName(link.to)}</span>}</div>)}</div><p>{step.interaction}</p></div><dl className={styles.state} aria-label="Illustrative state">{step.state.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div>
    <details className={styles.history}><summary>Journey so far · {index+1} of {scenario.steps.length}</summary><ol>{scenario.steps.slice(0,index+1).map((item,i)=><li key={item.title}><button type="button" aria-current={i===index?'step':undefined} onClick={()=>setIndex(i)}><strong>{i+1}. {item.title}</strong><span>{item.state.map(([label,value])=>`${label}: ${value}`).join(' · ')}</span></button></li>)}</ol></details>
    <div className={styles.detail} aria-live="polite" aria-atomic="true"><span className={styles.eyebrow}>Step {index+1} of {scenario.steps.length}</span><h3>{step.title}</h3><p>{step.text}</p><span className={styles.srOnly}>Current interaction: {step.interaction}. {step.state.map(([label,value])=>`${label}: ${value}`).join('. ')}.</span>{end && <div className={styles.outcomes}><p><strong>Outcome:</strong> {scenario.outcome}</p><p><strong>Trade-off:</strong> {scenario.tradeoff}</p></div>}</div>
    <div className={styles.controls} role="group" aria-label="Journey controls"><button type="button" aria-disabled={index===0} onClick={()=>{if (index>0) setIndex(index-1);}}>← Back</button><button type="button" aria-disabled={end} onClick={()=>{if (!end) setIndex(index+1);}}>Next →</button><button type="button" onClick={reset}>Reset</button><span>Step {index+1} / {scenario.steps.length}</span></div>
    {end && <fieldset className={styles.decision}><legend>Try a design decision: {exercise.question.prompt}</legend><div>{exercise.question.choices.map((item,i)=><button key={item} type="button" aria-pressed={answer===i} onClick={()=>setAnswer(i)}>{item}</button>)}</div>{answer!==null && <p role="status"><strong>{answer===exercise.question.correct?'Good choice.':'Consider the trade-off.'}</strong> {exercise.question.explanations[answer]}</p>}</fieldset>}
  </section>;
}
