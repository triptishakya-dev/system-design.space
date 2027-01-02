import type { Metadata } from 'next';
import Link from '@/components/navigation-link';
import { Shell } from '@/components/site';
import { BreadcrumbData, pageMetadata } from '@/lib/seo';
import styles from '@/app/topics/_lessons/lesson.module.css';
import editorial from './editorial.module.css';

export const metadata: Metadata = pageMetadata({ title: 'About the Editorial Team', description: 'Learn about System Design Space, our educational examples, sources and approach to engineering interview preparation.', path: '/editorial' });

export default function EditorialPage() {
  return <Shell><BreadcrumbData items={[{name:'Home',path:'/'},{name:'Editorial approach',path:'/editorial'}]}/><div className={`lesson-page ${styles.page}`}><div className={styles.hero}><div className={styles.wrap}><nav className={editorial.crumbs} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Editorial approach</span></nav><header className={styles.intro}><h1>About the editorial team</h1><p>System Design Space is an educational resource for learning architecture and preparing for engineering interviews.</p></header></div></div><div className={styles.wrap}><article className={`${styles.article} ${editorial.prose}`}>
    <section><h2>Who makes this site</h2><p>System Design Space is made by Nikhil Anand and Tripti Shakya. Articles credited to System Design Space Editorial represent the site’s editorial voice; the byline does not imply that a particular person authored every article.</p></section>
    <section><h2>How to use the material</h2><p>Lessons, diagrams and interactive exercises explain architecture choices and their trade-offs. Examples and capacity calculations are illustrative unless the page identifies a measured result. Real systems depend on their workload, constraints and implementation; verify assumptions before applying a design.</p><p>Our <Link href="/blog">engineering articles</Link> include sources and further reading. Company guides distinguish sourced information from practice material and explain that interview processes vary by role, team and location.</p></section>
    <section><h2>Sources and updates</h2><p>Where an article or guide cites a source, follow the link to inspect its context and current details. Technology and interview processes change, so a page’s review date describes the review shown there, not a guarantee that every linked source is unchanged. We welcome careful independent verification when using these materials.</p></section>
    <section><h2>Explore</h2><p>Start with the <Link href="/academy">System Design Academy</Link>, browse the <Link href="/learning-paths">learning paths</Link>, or visit the <Link href="/companies">company preparation guides</Link>.</p></section>
  </article></div></div></Shell>;
}
