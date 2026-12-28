import { fundamentals } from '@/app/topics/_lessons/part-01/fundamentals-data';
import { buildingBlocks } from '@/app/topics/_lessons/part-02/building-blocks-data';
import { lldLessons } from '@/app/topics/_lessons/part-03/lld-data';
import { hldLessons } from '@/app/topics/_lessons/part-04/hld-data';
import { distributedLessons } from '@/app/topics/_lessons/part-05/distributed-data';
import { infrastructureLessons } from '@/app/topics/_lessons/part-06/infrastructure-data';
import { foundations } from '@/app/topics/_lessons/part-07/cases-foundations';
import { content } from '@/app/topics/_lessons/part-07/cases-content';
import { realtime } from '@/app/topics/_lessons/part-07/cases-realtime';
import { commerce } from '@/app/topics/_lessons/part-07/cases-commerce';
import { coreLessons } from '@/app/topics/_lessons/part-08/emerging-core';
import { dataLessons } from '@/app/topics/_lessons/part-08/emerging-data';
import { companyGuides } from './company-guides';
import { additionalReportedQuestions } from './company-question-research';
import { answerImprovements } from './company-answer-improvements';
import { codingSeeds, behavioralSeeds, reportedSeeds, type CompanyQuestion, type QuestionType, type QuestionLevel } from './company-question-seeds';

const lessonGroups = [
  { lessons: fundamentals, category: 'System design' }, { lessons: buildingBlocks, category: 'System design' },
  { lessons: lldLessons, category: 'Low-level design' }, { lessons: hldLessons, category: 'System design' },
  { lessons: distributedLessons, category: 'System design' }, { lessons: infrastructureLessons, category: 'System design' },
  { lessons: foundations, category: 'System design' }, { lessons: content, category: 'System design' },
  { lessons: realtime, category: 'System design' }, { lessons: commerce, category: 'System design' },
  { lessons: coreLessons, category: 'System design' }, { lessons: dataLessons, category: 'System design' },
] as const;
const priorities: Record<string,string[]> = {
  google:['design-a-url-shortener','distributed-id-generation','high-availability','database-partitioning','distributed-consensus','caching-fundamentals','design-a-search-engine','design-google-drive'],
  amazon:['design-amazon-e-commerce','design-a-payment-gateway','rate-limiting','message-queues','database-transactions','distributed-transaction-patterns','object-oriented-programming','behavioral-design-patterns'],
  flipkart:['lld-interview-practice','object-oriented-programming','solid-principles','creational-design-patterns','behavioral-design-patterns','design-amazon-e-commerce','database-transactions','caching-fundamentals'],
  atlassian:['real-time-systems','design-google-drive','data-consistency','domain-driven-design','clean-architecture','solid-principles','rate-limiting','design-a-notification-system'],
  meta:['design-instagram','design-whatsapp','distributed-caching','database-partitioning','message-delivery-guarantees','object-storage','distributed-messaging','data-consistency'],
  uber:['design-uber','design-real-time-location-tracking','distributed-coordination','distributed-messaging','data-consistency','fault-tolerance','database-partitioning','load-balancing'],
};
const target:Record<QuestionLevel,number> = { Easy:30, Medium:40, Hard:30 };
const lessonQuestions = lessonGroups.flatMap(({lessons,category}) => Object.entries(lessons).flatMap(([slug,lesson]) => lesson.questions.map(question => ({
  id:`lesson-${slug}-${question.id}`, level:question.difficulty, category:category as QuestionType,
  prompt:question.prompt, answer:question.answer, origin:'Original practice' as const,
  context:'Original practice question from the System Design Academy; not attributed to this company.', lesson:`/topics/${slug}`,
}))));
const key = (prompt:string) => prompt.trim().toLowerCase().replace(/[^a-z0-9]+/g,'');

export function getCompanyQuestionBank(companyId:string): CompanyQuestion[] {
  const company = companyGuides[companyId];
  const reported = [...(reportedSeeds[companyId] ?? []), ...(additionalReportedQuestions[companyId] ?? [])];
  if (!company || !priorities[companyId]) return [];
  const base:CompanyQuestion[] = [
    ...reported.map((item,i) => ({...item,id:`reported-${i+1}`})),
    ...company.questions.map((item,i) => ({id:`guide-${i+1}`,level:item.level,category:(item.category === 'Behavioral' ? 'Behavioral' : item.category === 'Coding' ? 'Coding' : item.category === 'Low-level design' ? 'Low-level design' : 'System design') as QuestionType,prompt:item.prompt,answer:item.answer,origin:'Original practice' as const,context:'Original question written for this guide; not attributed to the company.'})),
    ...codingSeeds.map((item,i) => ({...item,id:`coding-${i+1}`,origin:'Original practice' as const,context:'Shared original coding practice; not attributed to the company.'})),
    ...behavioralSeeds.map((item,i) => ({...item,id:`behavior-${i+1}`,origin:'Original practice' as const,context:'Shared original behavioral practice; use a genuine example from your own experience.'})),
  ];
  const offset = Object.keys(priorities).indexOf(companyId) * 23;
  const rotated = [...lessonQuestions.slice(offset), ...lessonQuestions.slice(0,offset)];
  const ordered = [...rotated.filter(item => priorities[companyId].includes(item.lesson.slice('/topics/'.length))), ...rotated.filter(item => !priorities[companyId].includes(item.lesson.slice('/topics/'.length)))];
  const selected:CompanyQuestion[] = [];
  const seen = new Set<string>();
  const counts:Record<QuestionLevel,number> = {Easy:0, Medium:0, Hard:0};
  const foundationalLld = (['Easy','Medium','Hard'] as QuestionLevel[]).flatMap(level => ordered.filter(item => item.category === 'Low-level design' && item.level === level).slice(0, 3));
  for (const item of [...base, ...foundationalLld, ...ordered]) {
    const normalized = key(item.prompt);
    if (seen.has(normalized) || counts[item.level] >= target[item.level]) continue;
    seen.add(normalized); counts[item.level]++; selected.push(item);
  }
  if (selected.length !== 100) throw new Error(`Insufficient distinct questions for ${companyId}`);
  return selected.map(item => answerImprovements[item.id] ? { ...item, answer: `${item.answer} ${answerImprovements[item.id]}` } : item);
}
