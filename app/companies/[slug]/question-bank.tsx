'use client';
import { useMemo, useState } from 'react';
import Link from '@/components/navigation-link';
import type { CompanyQuestion } from '@/data/company-question-seeds';
import styles from './question-bank.module.css';

const levels = ['All difficulties','Easy','Medium','Hard'] as const;
const categories = ['All types','Coding','Low-level design','System design','Behavioral'] as const;
const origins = ['All sources','Candidate-reported','Official example','Original practice'] as const;
const pageSize = 10;
export default function QuestionBank({ questions, company }: { questions: CompanyQuestion[]; company: string }) {
  const [query,setQuery] = useState('');
  const [level,setLevel] = useState<string>(levels[0]);
  const [category,setCategory] = useState<string>(categories[0]);
  const [origin,setOrigin] = useState<string>(origins[0]);
  const [limit,setLimit] = useState(pageSize);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return questions.filter(item => (level === levels[0] || item.level === level) && (category === categories[0] || item.category === category) && (origin === origins[0] || item.origin === origin) && (!term || `${item.prompt} ${item.answer} ${item.context}`.toLowerCase().includes(term)));
  },[questions,query,level,category,origin]);
  const count = (name:CompanyQuestion['origin']) => questions.filter(item => item.origin === name).length;
  function reset() { setQuery(''); setLevel(levels[0]); setCategory(categories[0]); setOrigin(origins[0]); setLimit(pageSize); }
  return <section id="practice" className={styles.bank} aria-labelledby="bank-heading">
    <h2 id="bank-heading">100 interview practice questions</h2>
    <p>Research-backed examples and original practice for {company}. Difficulty is an editorial practice rating. Reported questions are unverified individual accounts, not a prediction of your interview.</p>
    <p className={styles.provenance}>{questions.filter(item => item.level === "Easy").length} easy · {questions.filter(item => item.level === "Medium").length} medium · {questions.filter(item => item.level === "Hard").length} hard</p>
    <p className={styles.provenance}>{count('Candidate-reported')} candidate-reported · {count('Official example')} official examples · {count('Original practice')} original practice. Some original questions also appear in other company banks or Academy lessons.</p>
    <div className={styles.filters}>
      <label>Search questions<input type="search" value={query} onChange={event => {setQuery(event.target.value);setLimit(pageSize);}} placeholder="Search by topic or phrase"/></label>
      <label>Difficulty<select value={level} onChange={event => {setLevel(event.target.value);setLimit(pageSize);}}>{levels.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Question type<select value={category} onChange={event => {setCategory(event.target.value);setLimit(pageSize);}}>{categories.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Provenance<select value={origin} onChange={event => {setOrigin(event.target.value);setLimit(pageSize);}}>{origins.map(item => <option key={item}>{item}</option>)}</select></label>
    </div>
    <div className={styles.results}><p role="status" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'question' : 'questions'} · Showing {Math.min(limit,filtered.length)} of {filtered.length}</p><button type="button" onClick={reset}>Clear filters</button></div>
    <div className={styles.questions}>{filtered.slice(0,limit).map(item => <details key={item.id}>
      <summary><span>{item.prompt}</span><small>{item.level} · {item.category}</small></summary>
      <div className={styles.answer}><p><strong>Answer framework:</strong> {item.answer}</p><p><strong>{item.origin}.</strong> {item.context}</p>{item.source && <p><a href={item.source.url} target="_blank" rel="noreferrer">View source: {item.source.title} ↗</a> <span>· Reviewed December 28, 2026</span></p>}{item.lesson && <p><Link href={item.lesson}>Explore the related Academy lesson →</Link></p>}</div>
    </details>)}</div>
    {filtered.length === 0 && <p>No questions match those filters. Clear them or try another search.</p>}
    {limit < filtered.length && <button type="button" className={styles.more} onClick={() => setLimit(value => value + pageSize)}>Show {Math.min(pageSize,filtered.length-limit)} more questions</button>}
  </section>;
}
