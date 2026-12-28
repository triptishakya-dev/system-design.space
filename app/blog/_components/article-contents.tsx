'use client';
import { useEffect, useState } from 'react';
import { currentSectionIndex } from './contents-model';
import styles from '../transactional-outbox/article.module.css';

type Section = readonly [string, string];
export default function ArticleContents({ sections }: { sections: readonly Section[] }) {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    let frame = 0;
    const elements = sections.map(([id]) => document.getElementById(id));
    const article = elements.find(Boolean)?.closest('article');
    const header = document.querySelector('body > header');
    const update = () => {
      frame = 0;
      const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
      const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const threshold = Math.max(headerBottom + 80, scrollPadding + 72);
      const atEnd = !!article && article.getBoundingClientRect().bottom <= window.innerHeight + 2;
      const index = currentSectionIndex(elements.map(element => element?.getBoundingClientRect().top ?? Infinity), threshold, atEnd);
      setCurrent(index < 0 ? null : sections[index][0]);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    schedule();
    window.addEventListener('scroll', schedule, { passive:true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', schedule);
    const observer = new ResizeObserver(schedule);
    if (article) observer.observe(article);
    if (header) observer.observe(header);
    return () => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); window.removeEventListener('hashchange', schedule); observer.disconnect(); if (frame) cancelAnimationFrame(frame); };
  }, [sections]);
  const links = <nav aria-label="Article sections">{sections.map(([id,label]) => <a key={id} href={`#${id}`} aria-current={current === id ? 'location' : undefined}>{label}</a>)}</nav>;
  return <aside className={styles.contents}><div className={styles.desktop}><h2>In this article</h2>{links}</div><details className={styles.mobile}><summary>In this article</summary>{links}</details></aside>;
}
