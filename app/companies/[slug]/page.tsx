import { pageMetadata, BreadcrumbData } from "@/lib/seo";
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from '@/components/navigation-link';
import { Shell } from '@/components/site';
import { companyPrep } from '@/data/companies';
import { companyGuides } from '@/data/company-guides';
import { getCompanyQuestionBank } from '@/data/company-question-banks';
import QuestionBank from './question-bank';
import { NavSymbol } from '@/components/nav-symbol';
import styles from './guide.module.css';

type Props = { params: Promise<{ slug: string }> };
const reviewed = 'December 28, 2026';

export function generateStaticParams() {
  return companyPrep.map(company => ({ slug: company.id }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const company = companyPrep.find(item => item.id === slug);
  if (!company || !companyGuides[slug]) return {};
  const title = `${company.name} Engineering Interview Preparation`;
  const description = `Prepare for ${company.name} engineering interviews with sourced guidance, candidate-reported examples, original practice questions, and system design lessons.`;
  return pageMetadata({title,description,path:`/companies/${slug}`});
}
export default async function CompanyGuidePage({ params }: Props) {
  const { slug } = await params;
  const company = companyPrep.find(item => item.id === slug);
  const guide = companyGuides[slug];
  if (!company || !guide) notFound();
  return <Shell><BreadcrumbData items={[{name:"Home",path:"/"},{name:"Companies",path:"/companies"},{name:company.name,path:`/companies/${slug}`}]}/><div className={`companies-page ${styles.page}`}>
    <div className={styles.hero}><div className={styles.wrap}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/companies">Companies</Link><span aria-hidden="true">/</span><span aria-current="page">{company.name}</span></nav>
      <header className={styles.header}><span className={styles.logo} data-company={company.id}><Image src={company.logo} alt="" width={64} height={48}/></span><div><span className={styles.eyebrow}>Engineering interview preparation</span><h1>{company.name} engineering interview preparation</h1><p>{company.summary}</p><p className={styles.reviewed}>Sources reviewed {reviewed} · {company.sector}</p></div></header>
      <p className={styles.scope}><strong>Scope:</strong> {guide.scope} Interview formats, expectations and tools can change by team, location, role and level. Your recruiter’s instructions take priority.</p>
    </div></div>
    <div className={`${styles.wrap} ${styles.layout}`}><nav className={styles.contents} aria-label="Guide sections"><h2>On this page</h2><a href="#research">What the sources say</a><a href="#preparation">How to prepare</a><a href="#practice">Practice questions</a><a href="#checklist">Preparation checklist</a><a href="#related">Related lessons</a><a href="#sources">Sources</a></nav>
      <div className={styles.content}>
        <section id="research"><h2>What the sources say</h2><p>These findings are limited to the linked materials. They are not a guaranteed sequence or a complete description of every interview.</p>{guide.evidence.map(item => <p key={item.text}>{item.text} <a className={styles.citation} href={guide.sources[item.source].url} target="_blank" rel="noreferrer" aria-label={`Source ${item.source + 1}: ${guide.sources[item.source].title} (opens in a new tab)`}>[{item.source + 1}]</a></p>)}</section>
        <section id="preparation"><h2>How to prepare</h2><p>These are editorial preparation suggestions, not claims about specific questions or required rounds.</p><div className={styles.prepGrid}>{guide.preparation.map(item => <article className={styles.card} key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></section>
        <QuestionBank key={slug} questions={getCompanyQuestionBank(slug)} company={company.name}/>
        <section id="checklist"><h2>Preparation checklist</h2><ul className={styles.checklist}>{guide.checklist.map(item => <li key={item}>{item}</li>)}</ul></section>
        <section id="related"><h2>Related system design lessons</h2><div className={styles.related}>{guide.related.map(item => <Link key={item.href} href={item.href}><span><strong>{item.title}</strong><small>{item.reason}</small></span><NavSymbol name="arrow"/></Link>)}</div></section>
        <section id="sources"><h2>Sources and limitations</h2><p>Reviewed {reviewed}. The dates below describe the sources when known; interview processes can change.</p><ol className={styles.sources}>{guide.sources.map((source, i) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} <span aria-hidden="true">↗</span></a><span>{source.kind} · {source.note}</span><span className={styles.sourceNumber}>Source {i + 1}</span></li>)}</ol></section>
        <p className={styles.back}><Link href="/companies">← Browse all company guides</Link></p>
      </div>
    </div>
  </div></Shell>;
}
