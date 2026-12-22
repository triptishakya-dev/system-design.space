"use client";

import { useState } from "react";
import styles from "./lesson.module.css";

const filters = ["All", "Most Asked", "Hard", "Medium", "Easy"] as const;

export type InterviewQuestion = {
  id: string;
  difficulty: "Hard" | "Medium" | "Easy";
  mostAsked: boolean;
  prompt: string;
  answer: string;
  example?: string;
};

export default function InterviewQuestions({ questions, compact = false }: {
  questions: readonly InterviewQuestion[];
  compact?: boolean;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("Most Asked");
  const visible = filter === "All" ? questions : questions.filter(question =>
    filter === "Most Asked" ? question.mostAsked : question.difficulty === filter,
  );

  return <section id="interview" className={compact ? `${styles.section} ${styles.compactInterview}` : styles.section} aria-labelledby="interview-heading">
    <h2 id="interview-heading">Interview questions</h2>
    <p>Open a question to compare your explanation with a sample answer.</p>
    <div className={styles.filters} role="group" aria-label="Filter interview questions">
      {filters.map(name => <button type="button" key={name} aria-pressed={name === filter}
        onClick={() => setFilter(name)}>{name}</button>)}
    </div>
    <p className={styles.resultCount} aria-live="polite">
      {visible.length} {visible.length === 1 ? "question" : "questions"}{filter === "Most Asked" && " · Editorial selection"}
    </p>
    <div className={styles.questions}>
      {visible.map(question => <details key={question.id}>
        <summary><span>{question.prompt}</span><small data-difficulty={question.difficulty}>{question.difficulty}</small></summary>
        <p>{question.answer}</p>
        {question.example && <p><strong>Example:</strong> {question.example}</p>}
      </details>)}
    </div>
  </section>;
}
