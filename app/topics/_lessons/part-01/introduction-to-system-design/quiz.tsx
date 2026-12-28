"use client";
import { useState } from 'react';
import base from '../../lesson.module.css';
import styles from './lesson.module.css';
const questions = [
  { q:'What does system design help us decide?', options:['How parts, data and interactions meet requirements','Only which programming language to use','Only the appearance of a page'], answer:0, explanation:'Design considers the system as a whole, including requirements and trade-offs; language and appearance are only individual choices.' },
  { q:'Who starts the product request in our example?', options:['Database','Customer’s browser or phone','Application server'], answer:1, explanation:'The browser or phone is the client and initiates this request.' },
  { q:'What does the application server do when a product is requested?', options:['Applies application logic and can read the product from storage','Only draws the screen','Always stores the product in the browser'], answer:0, explanation:'The server processes the request and can ask the database for data before responding.' },
  { q:'“Customers can place orders” is which kind of requirement?', options:['Functional','Non-functional','A capacity measurement'], answer:0, explanation:'It describes what the system must do. A response-time or availability goal describes a quality.' },
  { q:'What is a bottleneck?', options:['Any database','A component limiting progress for the current workload','Any component with more than one instance'], answer:1, explanation:'A bottleneck is the limiting part of a particular workload; it can change as the system changes.' },
  { q:'Adding a second application instance is an example of…', options:['Vertical scaling','Horizontal scaling','Encryption'], answer:1, explanation:'Horizontal scaling adds instances. Vertical scaling changes resources on an instance.' },
  { q:'Why can two application servers still fail to serve a request?', options:['Two servers cannot share work','They may both need an unavailable shared database','Adding a server always disables the network'], answer:1, explanation:'Redundancy in one tier does not remove failure risks in shared dependencies.' },
  { q:'What can happen after a product price changes if the old price is cached?', options:['The cache always changes instantly','The cached price may be stale','The database becomes a browser'], answer:1, explanation:'A cached copy can remain old until a freshness or invalidation policy updates or removes it.' },
  { q:'Why might a team choose a simpler design?', options:['It may meet current needs with less cost and operational work','It guarantees no failures','It eliminates the need for security'], answer:0, explanation:'Choose appropriate complexity for the requirements; simplicity does not eliminate all failure or security risks.' },
  { q:'Before choosing components, what should you clarify?', options:['The requirements, constraints and expected workload','The final product logo only','The name of every future server'], answer:0, explanation:'Knowing what users need and what constraints apply helps justify later design choices.' },
  { q:'Extra application servers did not fix a slow sale. What next?', options:['Assume the problem is solved','Measure the request path and investigate the shared database','Keep adding servers without measuring'], answer:1, explanation:'A shared database or another dependency may be the bottleneck. Measure before selecting a fix.' },
] as const;
export default function Quiz() {
  const [answers,setAnswers] = useState<Record<number,number>>({});
  return <section id="quiz" className={`${base.section} ${styles.quiz}`} aria-labelledby="quiz-title"><h2 id="quiz-title">Check your understanding</h2><p>Choose an answer to see an explanation. You can change your choice and try again.</p>
    {questions.map((item,i) => <fieldset key={item.q} className={styles.quizCard}><legend>{i+1}. {item.q}</legend><div className={styles.quizOptions}>{item.options.map((option,j) => <label key={option}><input type="radio" name={`quiz-${i}`} checked={answers[i] === j} onChange={() => setAnswers(previous => ({...previous,[i]:j}))}/>{option}</label>)}</div>{answers[i] !== undefined && <p role="status"><strong>{answers[i] === item.answer ? 'Correct.' : 'Not quite.'}</strong> {item.explanation}</p>}</fieldset>)}
  </section>;
}
