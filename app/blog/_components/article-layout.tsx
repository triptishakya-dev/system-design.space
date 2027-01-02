import { ArticleData, BreadcrumbData } from "@/lib/seo";
import Link from '@/components/navigation-link';
import type { ReactNode } from 'react';
import { Shell } from '@/components/site';
import { HomeChatbot } from '@/components/home-chatbot';
import { HeroSocialLinks } from '@/components/hero-social-links';
import { site } from '@/data/site';
import journal from '@/components/blog-listing.module.css';
import hero from '@/components/home-hero.module.css';
import styles from '../transactional-outbox/article.module.css';
import local from './article-extras.module.css';
import { CopyArticleLink } from '../transactional-outbox/copy-article-link';
import ArticleContents from './article-contents';

type Source = { title:string; href:string; note:string };
type Section = readonly [string,string];
export function Diagram({ title, children }: { title:string; children:ReactNode }) {
  return <figure className={local.figure}><figcaption>{title}</figcaption><div>{children}</div></figure>;
}
export function Flow({ title, steps }: { title:string; steps:readonly string[] }) {
  return <Diagram title={title}><ol className={local.flow}>{steps.map(step=><li key={step}>{step}</li>)}</ol></Diagram>;
}
export function Code({ label, children }: {label:string;children:string}) {
  return <div><span className={local.codeHint}>Scroll horizontally to view the full example →</span><pre tabIndex={0} aria-label={label}><code>{children}</code></pre></div>;
}
export function Citation({ n, sources }: {n:number; sources:readonly Source[]}) {
  const source = sources[n-1];
  return <a className={local.citation} href={source.href} target="_blank" rel="noreferrer" aria-label={`Source ${n}: ${source.title} (opens in a new tab)`}>[{n}]</a>;
}
export default function ArticleLayout({ path, title, category, intro, minutes, sections, sources, diagram, children, related }: { path:string; title:string; category:string; intro:string; minutes:number; sections:readonly Section[]; sources:readonly Source[]; diagram:ReactNode; children:ReactNode; related:readonly {title:string;href:string}[] }) {
  const contents = [...sections, ['sources','Sources'] as const];
  return <Shell><ArticleData title={title} description={intro} path={path}/><BreadcrumbData items={[{name:"Home",path:"/"},{name:"Journal",path:"/blog"},{name:title,path}]}/><div className={`journal-page ${journal.page}`}><HomeChatbot>
    <section className={hero.hero} aria-labelledby="article-title"><div className={hero.wrap}>
      <nav className={journal.crumbs} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/blog">Journal</Link><span aria-hidden="true">/</span><span aria-current="page">{title}</span></nav>
      <div className={hero.layout}><div className={hero.copy}><span className={hero.eyebrow}>{category}</span><h1 id="article-title">{title}</h1><p>{intro}</p><div className={styles.byline}><Link href="/editorial">{site.name} Editorial</Link> <span>·</span> {minutes} min read <span>·</span> Expanded and reviewed Dec 28, 2026</div><CopyArticleLink/><HeroSocialLinks/></div>{diagram}</div>
    </div></section>
    <div className={styles.layout}><ArticleContents sections={contents}/>
      <article className={`${styles.prose} ${local.prose}`} aria-labelledby="article-title">{children}<section id="sources" tabIndex={-1}><h2>Sources and further reading</h2><p>Reviewed December 28, 2026. Examples in this article are illustrative unless otherwise stated.</p><ol className={local.sources}>{sources.map((source,i)=><li key={source.href}><a href={source.href} target="_blank" rel="noreferrer">[{i+1}] {source.title} ↗</a><span>{source.note}</span></li>)}</ol></section><nav className={styles.related} aria-label="Related reading">{related.map(item=><Link key={item.href} href={item.href}>{item.title} →</Link>)}<Link href="/blog">Browse all articles →</Link></nav></article>
    </div>
  </HomeChatbot></div></Shell>;
}
