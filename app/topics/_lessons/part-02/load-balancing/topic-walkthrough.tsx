"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

export function TopicWalkthrough({ caption, flows, example }: {
  caption: string;
  flows: string[][];
  example: string;
}) {
  const [current, setCurrent] = useState(0);
  const steps = flows.flatMap((flow, row) => flow.map((label, column) => ({ row, column, label })));
  const active = steps[current];

  return <figure className={styles.topicExample}>
    <figcaption>{caption}</figcaption>
    <div className={styles.exampleFlows} aria-label={`${caption} diagram`}>
      {flows.map((flow, row) => <div className={styles.exampleFlow} key={row}>
        {flow.map((label, column) => <span className={styles.exampleStepGroup} data-active={active.row === row && active.column === column ? "true" : undefined} key={column}>
          {column > 0 && <span className={styles.exampleArrow} aria-hidden="true">→</span>}
          <span className={styles.exampleStep} data-active={active.row === row && active.column === column ? "true" : undefined}>{label}</span>
        </span>)}
      </div>)}
    </div>
    <p className={styles.walkthroughStatus} aria-live="polite" aria-atomic="true">
      Step {current + 1} of {steps.length}{flows.length > 1 ? ` · Path ${active.row + 1} of ${flows.length}` : ""}: <strong>{active.label}</strong>
    </p>
    <div className={styles.walkthroughControls} aria-label={`${caption} walkthrough controls`}>
      <button type="button" onClick={() => setCurrent(current - 1)} disabled={current === 0} aria-label={`Previous step: ${caption}`}>Previous</button>
      {current < steps.length - 1
        ? <button type="button" onClick={() => setCurrent(current + 1)} aria-label={`Next step: ${caption}`}>Next step</button>
        : <button type="button" onClick={() => setCurrent(0)} aria-label={`Replay: ${caption}`}>Replay</button>}
    </div>
    <p><strong>Example:</strong> {example}</p>
  </figure>;
}
