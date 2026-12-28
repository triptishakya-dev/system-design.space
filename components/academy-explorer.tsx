"use client";

import { HeroSocialLinks } from "@/components/hero-social-links";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { NavSymbol } from "./nav-symbol";
import hero from "./home-hero.module.css";
import styles from "./academy-intro.module.css";
import catalog from "./academy-catalog.module.css";
import { HomeChatbot } from "./home-chatbot";
import { curriculumParts as parts } from "@/data/system-design-curriculum";

const featured = [
  {level:"BEGINNER", title:"Load Balancing", copy:"L4 vs L7, algorithms, health checks and how to avoid making the balancer your new single point of failure.", meta:"22 min · 6 diagrams · quiz", type:"lb"},
  {level:"INTERMEDIATE", title:"Consistent Hashing", copy:"Why modulo hashing reshuffles everything, how rings and virtual nodes fix it, and where DynamoDB and Cassandra use it.", meta:"19 min · 5 diagrams · quiz", type:"hash"},
];
const curriculum = parts.map((part, partIndex) => ({
  name: part.name,
  id: `curriculum-part-${partIndex + 1}`,
  level: part.level,
  entries: part.lessons.map(([title, copy, slug], lessonIndex) => ({ title, copy, slug, number: parts.slice(0, partIndex).reduce((sum, previous) => sum + previous.lessons.length, 0) + lessonIndex + 1 })),
}));
const topics = curriculum.flatMap(group => group.entries);
const categories = [{ name: "All topics", count: topics.length }, ...curriculum.map(group => ({ name: group.name, count: group.entries.length }))];
const popular = [
  ["Design a URL Shortener", "Build in the playground", "Easy", "/playground"],
  ["Design a Chat System (WhatsApp)", "Architecture overview", "Hard", "/#whatsapp-architecture"],
  ["Design a News Feed (Instagram)", "Architecture overview", "Medium", "/#instagram-architecture"],
  ["Design a Ride-Hailing Service (Uber)", "Architecture overview", "Hard", "/#uber-architecture"],
];
const learningPaths = [
  ["System Design: Beginner to Advanced", "From the first request to a complete system design.", "6 modules · 6 weeks", "Open learning path", "/learning-paths/beginner-to-advanced"],
  ["Distributed Systems Foundations", "Reason about consistency, coordination, and failure.", "6 modules · 4 weeks", "Browse learning paths", "/learning-paths"],
];

function BalancerGraphic() {
  return <svg viewBox="0 0 320 148" role="img" aria-label="A load balancer routes requests to three servers">
    <g fill="none" stroke="#7c88c3" strokeWidth="1.5">
      <path d="M160 42v30M63 104V78q0-6 6-6h182q6 0 6 6v26M160 72v32"/>
      <path d="m59 98 4 6 4-6m89 0 4 6 4-6m89 0 4 6 4-6"/>
    </g>
    <rect x="102" y="14" width="116" height="32" rx="8" fill="#302548" stroke="#a38ae2"/>
    <text x="160" y="35" textAnchor="middle">Load balancer</text>
    {[63,160,257].map((x, i) => <g key={x}>
      <rect x={x-24} y="106" width="48" height="28" rx="7" fill="#142537" stroke="#6594af"/>
      <text x={x} y="124" textAnchor="middle">S{i+1}</text>
    </g>)}
  </svg>;
}

function HashGraphic() {
  return <svg viewBox="0 0 320 148" role="img" aria-label="A key maps clockwise to node B on a four-node hash ring">
    <circle cx="159" cy="74" r="52" fill="none" stroke="#616387" strokeWidth="1.5" strokeDasharray="4 4"/>
    <path d="M192 34a52 52 0 0 1 19 36m-5-5 5 6 4-7" fill="none" stroke="#82d6ee" strokeWidth="2"/>
    <circle cx="192" cy="34" r="4" fill="#a4eaff"/><text x="206" y="34">key</text>
    {[[159,22],[211,74],[159,126],[107,74]].map(([x,y], i) => <g key={i}>
      <rect x={x-16} y={y-12} width="32" height="24" rx="7" fill={i === 1 ? "#263a4c" : "#26223b"} stroke={i === 1 ? "#83d9ef" : "#8d7cba"}/>
      <text x={x} y={y+4} textAnchor="middle">{"ABCD"[i]}</text>
    </g>)}
  </svg>;
}

export default function AcademyExplorer(){
  const [query,setQuery]=useState("");
  const [level,setLevel]=useState("All");
  const [category,setCategory]=useState("All topics");
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      const target = event.target;
      if (event.key !== "/" || event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [role=textbox], [role=dialog], dialog"))) return;
      event.preventDefault();
      searchRef.current?.focus();
    }
    document.addEventListener("keydown", focusSearch);
    return () => document.removeEventListener("keydown", focusSearch);
  }, []);
  const normalized = query.trim().toLowerCase().replace(/\bcap theorem\b/g, "cap");
  const visibleFeatured = featured.filter(item =>
    (level === "All" || item.level === level.toUpperCase()) &&
    `${item.title} ${item.copy}`.toLowerCase().includes(normalized)
  );
  const visibleGroups = curriculum.map(group => ({
    ...group,
    entries: group.entries.filter(({ title, copy }) =>
      (category === "All topics" || category === group.name) &&
      `${title} ${copy}`.toLowerCase().includes(normalized)
    ),
  })).filter(group => group.entries.length > 0);
  return <div className="academy-page">
    <section className={hero.hero} aria-labelledby="academy-title">
      <div className={hero.wrap}>
        <div className={hero.layout}>
          <div className={hero.copy}>
            <nav className={styles.crumbs} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">System Design</span></nav>
            <h1 id="academy-title">System Design <em>Academy</em></h1>
            <p>Explore how large systems stay fast, available, and correct, with diagrams, trade-offs, interview questions, and hands-on challenges.</p>
            <HeroSocialLinks/>
          </div>
          <div className={styles.searchArea}>
            <label className={styles.searchLabel} htmlFor="academy-search">Search the academy</label>
            <div className={styles.searchBox}>
              <NavSymbol name="search"/>
              <input id="academy-search" type="search" ref={searchRef} value={query} onChange={event => setQuery(event.target.value)} placeholder="Search topics, e.g. sharding" aria-keyshortcuts="/"/>
              <kbd aria-hidden="true">/</kbd>
            </div>
            <div className={styles.popular}><span>Popular</span>{["CAP theorem","Rate limiting","Consistent hashing"].map(term =>
              <button key={term} type="button" onClick={() => { setQuery(term); setCategory("All topics"); }}>{term}</button>
            )}</div>
          </div>
        </div>
      </div>
    </section>
    <section className={styles.start} aria-labelledby="academy-start-title">
      <div className="academy-wrap">
        <div className={styles.heading}>
          <h2 id="academy-start-title">Start here</h2>
          <div className={styles.filters} role="group" aria-label="Featured lesson level">
            {["All","Beginner","Intermediate","Advanced"].map(item =>
              <button key={item} type="button" aria-pressed={level === item} onClick={() => setLevel(item)}>{item}</button>
            )}
          </div>
        </div>
        <div className={styles.grid}>
          {visibleFeatured.map(item => <article className={styles.card} key={item.type}>
            <div className={styles.art}>{item.type === "lb" ? <BalancerGraphic/> : <HashGraphic/>}</div>
            <div className={styles.content}>
              <span className={styles.badge} data-level={item.level}>{item.level}</span>
              <h3>{item.title}</h3><p>{item.copy}</p>
              <div className={styles.meta}><small>{item.meta}</small>
                {item.type === "lb" ? <Link href="/topics/load-balancing">Open lesson <NavSymbol name="arrow"/></Link> :
                  <Link href="#academy-curriculum" onClick={() => { setCategory("All topics"); setQuery(""); }}>Browse all topics <NavSymbol name="arrow"/></Link>}
              </div>
            </div>
          </article>)}
          {visibleFeatured.length === 0 && <div className={styles.empty}>
            <p>No featured lessons match these filters.</p>
            {visibleGroups.length > 0 && <a href="#academy-curriculum">View catalog results <NavSymbol name="arrow"/></a>}
            <button type="button" onClick={() => { setLevel("All"); setQuery(""); }}>Reset featured filters</button>
          </div>}
        </div>
      </div>
    </section>
    <section className={catalog.section} aria-labelledby="catalog-title">
      <div className="academy-wrap">
        <h2 id="catalog-title" className={catalog.title}>Topic catalog</h2>
        <div className={catalog.layout}>
          <aside className={catalog.categories} aria-label="Topic categories">
            <h3>Categories</h3>
            {categories.map(({name,count}) => <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>
              <span>{name}</span><small>{count}</small>
            </button>)}
            <a href="#architecture-guides">Architecture guides <NavSymbol name="arrow"/></a>
          </aside>
          <div className={catalog.mobileFilter}>
            <label htmlFor="academy-category">Category</label>
            <select id="academy-category" value={category} onChange={event => setCategory(event.target.value)}>
              {categories.map(({name,count}) => <option key={name} value={name}>{name} ({count})</option>)}
            </select>
          </div>
          <div className={catalog.curriculum} id="academy-curriculum" tabIndex={-1}>
            {visibleGroups.map(group => <section key={group.name} id={group.id} className={catalog.curriculumGroup} aria-label={group.name}>
              <header className={catalog.groupHead}><h3>{group.name}</h3><span className={catalog.badge} data-level={group.level}>{group.level}</span></header>
              <div className={catalog.topics}>{group.entries.map(topic => (
                <article className={catalog.topic} key={topic.title} id={topic.title === "Load Balancing" ? "load-balancing" : undefined} tabIndex={topic.title === "Load Balancing" ? -1 : undefined}>
                  <Link className={catalog.topicRoute} href={`/topics/${topic.slug}`} aria-label={`Open ${topic.title} topic page`} />
                  <span className={catalog.number}>{String(topic.number).padStart(2,"0")}</span>
                  <h4>{topic.title}</h4><p>{topic.copy}</p>
                  {topic.title === "Load Balancing" && <Link className={catalog.link} href="/topics/load-balancing">Open lesson <NavSymbol name="arrow"/></Link>}
                </article>
              ))}</div>
            </section>)}
            {!visibleGroups.length && <div className={styles.empty}><p>No topics match your filters.</p>
              <button type="button" onClick={() => { setQuery(""); setCategory("All topics"); }}>Reset catalog filters</button>
            </div>}
          </div>
        </div>
      </div>
    </section>
    <section id="architecture-guides" className={catalog.section} aria-label="Related Academy resources">
      <div className={`academy-wrap ${catalog.resources}`}>
        <div><h2 className={catalog.title}>Popular architecture guides</h2>
          <ul className={catalog.guides}>{popular.map(([title,action,level,href]) => <li key={title}>
            <Link href={href}><span><strong>{title}</strong><small>{action}</small></span>
              <span className={catalog.badge} data-level={level}>{level}</span><NavSymbol name="arrow"/>
            </Link>
          </li>)}</ul>
        </div>
        <div><h2 className={catalog.title}>Related learning paths</h2>
          <div className={catalog.paths}>{learningPaths.map(([title,copy,meta,action,href]) => <article key={title} className={catalog.path}>
            <h3>{title}</h3><p>{copy}</p>
            <div><small>{meta}</small><Link className={catalog.link} href={href}>{action} <NavSymbol name="arrow"/></Link></div>
          </article>)}</div>
        </div>
      </div>
    </section>
    <HomeChatbot/>
  </div>;
}
